// Code that outlives its component (R2) and code that cannot run on a server (R1) of docs/INVARIANTS.md.
import { HOW, scopes } from './scopes.mjs';

/**
 * R1: what only a browser window has. A server render has none of it, so a component reads the document from
 * `inject(DOCUMENT)` (or an element's `ownerDocument`) and the rest from that document's `defaultView`.
 */
const BROWSER_GLOBALS = [
  'window',
  'document',
  'navigator',
  'localStorage',
  'sessionStorage',
  'location',
  'history',
  'screen',
  'matchMedia',
  'getComputedStyle',
  'getSelection',
  'requestAnimationFrame',
  'cancelAnimationFrame',
];

/** What a timer is cancelled with. */
const CANCEL_OF = {
  setTimeout: 'clearTimeout',
  setInterval: 'clearInterval',
  requestAnimationFrame: 'cancelAnimationFrame',
};
const CANCELS = new Set(Object.values(CANCEL_OF));

/** Operators that end a subscription without anybody keeping it. */
const ENDS_ITSELF = new Set([
  'takeUntilDestroyed',
  'takeUntil',
  'take',
  'first',
]);

const calleeName = (node) =>
  node.type === 'Identifier'
    ? node.name
    : node.type === 'MemberExpression' && !node.computed
      ? node.property.name
      : undefined;

/** The last name of a reference: `timer` in `timer`, `this.timer` or `exit.timer`. */
const nameOf = (node) => {
  if (!node) return undefined;
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'PrivateIdentifier') return `#${node.name}`;
  if (node.type === 'MemberExpression' && !node.computed) {
    return nameOf(node.property);
  }
  if (node.type === 'ChainExpression') return nameOf(node.expression);
  return undefined;
};

/** Every name a cancel argument can stand for, following one local (`const frame = this.frames.get(key)`). */
function namesBehind(context, node, seen = new Set()) {
  if (!node || seen.has(node)) return [];
  seen.add(node);
  const direct = nameOf(node);
  switch (node.type) {
    case 'Identifier': {
      let scope = context.sourceCode.getScope(node);
      while (scope && !scope.set.has(node.name)) scope = scope.upper;
      const definition = scope?.set.get(node.name)?.defs[0]?.node;
      const loop = definition?.parent?.parent;
      const source =
        definition?.type === 'VariableDeclarator'
          ? (definition.init ??
            (loop?.type === 'ForOfStatement' ? loop.right : undefined))
          : undefined;
      return [direct, ...namesBehind(context, source, seen)];
    }
    case 'LogicalExpression':
      return namesBehind(context, node.left, seen);
    case 'ChainExpression':
      return namesBehind(context, node.expression, seen);
    case 'CallExpression':
      // `frames.get(key)` and `frames.values()` hand out what `frames` keeps.
      return node.callee.type === 'MemberExpression'
        ? namesBehind(context, node.callee.object, seen)
        : [];
    default:
      return direct ? [direct] : [];
  }
}

/** Where the value of a call ends up: a name, `null` when it is dropped, `undefined` when it is passed on. */
function keptAs(node) {
  let current = node;
  let parent = current.parent;
  while (
    parent.type === 'ChainExpression' ||
    parent.type === 'ConditionalExpression' ||
    parent.type === 'LogicalExpression'
  ) {
    current = parent;
    parent = current.parent;
  }
  if (parent.type === 'ExpressionStatement') return null;
  if (parent.type === 'UnaryExpression' && parent.operator === 'void') {
    return null;
  }
  if (parent.type === 'VariableDeclarator') return nameOf(parent.id);
  if (parent.type === 'AssignmentExpression') return nameOf(parent.left);
  if (parent.type === 'PropertyDefinition') return nameOf(parent.key);
  if (
    parent.type === 'CallExpression' &&
    ['set', 'push', 'add'].includes(calleeName(parent.callee))
  ) {
    return nameOf(parent.callee.object);
  }
  return undefined;
}

/**
 * A timer that must run even after its component is gone. Cancelling either of these would leak what it
 * releases, and neither reads component state:
 * - `URL.revokeObjectURL(url)`: an object URL lives until it is revoked.
 * - `node.remove()` on a local: a throwaway node appended outside the component.
 */
function onlyReleases(callback) {
  if (callback?.type !== 'ArrowFunctionExpression') return false;
  const body =
    callback.body.type === 'BlockStatement'
      ? callback.body.body.length === 1
        ? callback.body.body[0].expression
        : undefined
      : callback.body;
  const call = body?.type === 'ChainExpression' ? body.expression : body;
  if (call?.type !== 'CallExpression') return false;
  const { object, property } = call.callee;
  if (object?.type !== 'Identifier') return false;
  return object.name === 'URL'
    ? property.name === 'revokeObjectURL'
    : property.name === 'remove' && call.arguments.length === 0;
}

const timerCleanup = {
  create(context) {
    const started = [];
    const cancelled = new Map();
    return {
      CallExpression(node) {
        const name = calleeName(node.callee);
        if (Object.hasOwn(CANCEL_OF, name ?? '')) started.push({ node, name });
        if (CANCELS.has(name)) {
          const names = cancelled.get(name) ?? new Set();
          namesBehind(context, node.arguments[0]).forEach((n) => names.add(n));
          cancelled.set(name, names);
        }
      },
      'Program:exit'() {
        for (const { node, name } of started) {
          if (onlyReleases(node.arguments[0])) continue;
          const handle = keptAs(node);
          const cancel = CANCEL_OF[name];
          if (handle && cancelled.get(cancel)?.has(handle)) continue;
          context.report({
            node,
            message: `R2: keep what ${name} returns and give it to ${cancel} when the component is destroyed. ${HOW}`,
          });
        }
      },
    };
  },
};

/** The controller behind `{ signal: controller.signal }`. */
const signalOwner = (options) => {
  const signal =
    options?.type === 'ObjectExpression'
      ? options.properties.find((property) => nameOf(property.key) === 'signal')
      : undefined;
  return signal?.value.type === 'MemberExpression'
    ? nameOf(signal.value.object)
    : undefined;
};

const listenerCleanup = {
  create(context) {
    const added = [];
    const removed = new Set();
    const aborted = new Set();
    const listened = [];
    const called = new Set();
    const key = ([type, handler]) =>
      `${context.sourceCode.getText(type)} ${nameOf(handler)}`;
    return {
      CallExpression(node) {
        const name = calleeName(node.callee);
        called.add(name);
        if (name === 'addEventListener') added.push(node);
        if (name === 'abort' && node.callee.type === 'MemberExpression') {
          aborted.add(nameOf(node.callee.object));
        }
        if (name === 'removeEventListener' && node.arguments.length >= 2) {
          removed.add(key(node.arguments));
        }
        if (name === 'listen' && /renderer/i.test(nameOf(node.callee.object))) {
          listened.push(node);
        }
      },
      'Program:exit'() {
        for (const node of added) {
          const [, handler, options] = node.arguments;
          const controller = signalOwner(options);
          if (controller && aborted.has(controller)) continue;
          if (nameOf(handler) && removed.has(key(node.arguments))) continue;
          context.report({
            node,
            message: `R2: pass a named handler and give the same one to removeEventListener when the component is destroyed. ${HOW}`,
          });
        }
        for (const node of listened) {
          const handle = keptAs(node);
          if (handle === undefined || (handle && called.has(handle))) continue;
          context.report({
            node,
            message: `R2: keep what listen returns and call it when the component is destroyed. ${HOW}`,
          });
        }
      },
    };
  },
};

const observerCleanup = {
  create(context) {
    const created = [];
    const disconnected = new Set();
    return {
      NewExpression(node) {
        if (/Observer$/.test(calleeName(node.callee))) created.push(node);
      },
      CallExpression(node) {
        if (calleeName(node.callee) === 'disconnect') {
          namesBehind(context, node.callee.object).forEach((n) =>
            disconnected.add(n),
          );
        }
      },
      'Program:exit'() {
        for (const node of created) {
          if (disconnected.has(keptAs(node))) continue;
          context.report({
            node,
            message: `R2: keep the observer and disconnect it when the component is destroyed. ${HOW}`,
          });
        }
      },
    };
  },
};

/** Whether the chain before `.subscribe` ends the subscription on its own. */
const endsItself = (source) =>
  source.type === 'CallExpression' &&
  calleeName(source.callee) === 'pipe' &&
  source.arguments.some(
    (operator) =>
      operator.type === 'CallExpression' &&
      ENDS_ITSELF.has(calleeName(operator.callee)),
  );

const subscriptionCleanup = {
  create(context) {
    const subscribed = [];
    const unsubscribed = new Set();
    return {
      CallExpression(node) {
        const name = calleeName(node.callee);
        if (name === 'subscribe' && node.callee.type === 'MemberExpression') {
          subscribed.push(node);
        }
        if (name === 'unsubscribe' && node.callee.type === 'MemberExpression') {
          namesBehind(context, node.callee.object).forEach((n) =>
            unsubscribed.add(n),
          );
        }
      },
      'Program:exit'() {
        for (const node of subscribed) {
          if (endsItself(node.callee.object)) continue;
          const handle = keptAs(node);
          // Passed on (returned, listed, added to a collection): whoever receives it closes it.
          if (handle === undefined || unsubscribed.has(handle)) continue;
          if (handle && /subscriptions$/i.test(handle) && unsubscribed.size) {
            continue;
          }
          context.report({
            node,
            message: `R2: close the subscription with the component: pipe(takeUntilDestroyed()), or keep it and unsubscribe on destroy. ${HOW}`,
          });
        }
      },
    };
  },
};

const andes = {
  rules: {
    'timer-cleanup': timerCleanup,
    'listener-cleanup': listenerCleanup,
    'observer-cleanup': observerCleanup,
    'subscription-cleanup': subscriptionCleanup,
  },
};

export const lifecycleConfigs = (root) => {
  const { production, productionIgnores } = scopes(root);
  return [
    {
      files: production,
      ignores: productionIgnores,
      plugins: { andes },
      rules: {
        'no-restricted-globals': [
          'error',
          {
            globals: BROWSER_GLOBALS.map((name) => ({
              name,
              message: `R1: there is no browser on a server; use inject(DOCUMENT) or element.ownerDocument, and its defaultView. ${HOW}`,
            })),
            checkGlobalObject: true,
          },
        ],
        'andes/timer-cleanup': 'error',
        'andes/listener-cleanup': 'error',
        'andes/observer-cleanup': 'error',
        'andes/subscription-cleanup': 'error',
      },
    },
  ];
};
