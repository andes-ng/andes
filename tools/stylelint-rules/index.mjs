import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { encapsulateStyle } from '@angular/compiler';
import postcss from 'postcss';
import stylelint from 'stylelint';
import { literalsIn, packageCensus, walkValues } from './literals.mjs';

const CONVENTION = 'Convention: docs/INVARIANTS.md';

function rule(name, check) {
  const ruleName = `andes/${name}`;
  const ruleFunction = (enabled) => (root, result) => {
    if (!enabled) return;
    check(root, (node, message) =>
      stylelint.utils.report({
        ruleName,
        result,
        node,
        message: `${message}. ${CONVENTION} (${ruleName})`,
      }),
    );
  };
  ruleFunction.ruleName = ruleName;
  ruleFunction.messages = {};
  return stylelint.createPlugin(ruleName, ruleFunction);
}

/** A literal color: a hex value, or a color function written with numbers instead of a token. */
const LITERAL_COLOR =
  /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.]/;

/** A component names a color in a custom property; every other declaration reads it. */
function walkReads(root, visit) {
  root.walkDecls((declaration) => {
    if (!declaration.prop.startsWith('--')) visit(declaration);
  });
}

const insideKeyframes = (node) => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === 'atrule' && /keyframes$/.test(parent.name)) return true;
  }
  return false;
};

const insideAtRule = (node, pattern) => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (
      parent.type === 'atrule' &&
      pattern.test(`${parent.name} ${parent.params}`)
    )
      return true;
  }
  return false;
};

/** `:not(...)` names what a selector excludes, so it says nothing about what it matches. */
function withoutNegations(selector) {
  let out = selector;
  let previous;
  do {
    previous = out;
    out = out.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '');
  } while (out !== previous);
  return out;
}

/** The selectors of a rule with those of the rules it is nested in. */
function fullSelectors(node) {
  const own = postcss.list.comma(node.selector);
  let parent = node.parent;
  while (parent && parent.type !== 'rule') parent = parent.parent;
  if (!parent) return own;
  return fullSelectors(parent).flatMap((outer) =>
    own.map((inner) =>
      inner.includes('&') ? inner.replaceAll('&', outer) : `${outer} ${inner}`,
    ),
  );
}

const colorFromToken = rule('color-from-token', (root, report) => {
  walkReads(root, (declaration) => {
    if (LITERAL_COLOR.test(declaration.value))
      report(
        declaration,
        `"${declaration.prop}" holds a literal color; define it as a custom property and read it with var()`,
      );
  });
});

const noHostMargin = rule('no-host-margin', (root, report) => {
  root.walkRules((node) => {
    const onHost = postcss.list
      .comma(node.selector)
      .some((part) => /^:host(\([^)]*\))?$/.test(part.trim()));
    if (!onHost) return;
    for (const child of node.nodes) {
      if (child.type === 'decl' && /^margin/.test(child.prop))
        report(
          child,
          `"${child.prop}" on :host; the screen decides the space between components`,
        );
    }
  });
});

/** True for a transition layer that animates every property, said or implied. */
const animatesEverything = (layer) => {
  const words = postcss.list.space(layer);
  return (
    words.includes('all') ||
    /^(?:-?[\d.]+m?s|var\(--andes-(?:motion-)?duration-)/.test(words[0] ?? '')
  );
};

const noTransitionAll = rule('no-transition-all', (root, report) => {
  root.walkDecls(/^transition(-property)?$/, (declaration) => {
    if (postcss.list.comma(declaration.value).some(animatesEverything))
      report(
        declaration,
        'Name the properties that move; a transition of "all" animates layout and whatever is added later',
      );
  });
});

const NO_OUTLINE = /^(none|0(px)?)(\s|$)/;
/**
 * A rule that paints where the focus is: a focus pseudo-class, or `data-active`, the attribute the
 * library sets on the row the keys are on inside a menu or a list.
 */
const FOCUS = /:focus(-visible|-within)?(?![\w-])|\[data-active\]/;
/**
 * Exception: an element out of the tab order holds focus only so the keys work (a menu pane, a panel
 * body), and there is no control to point at. The selector has to say so.
 */
const FOCUS_HOLDER = /\[tabindex=['"]?-1['"]?\]/;
const INDICATOR =
  /^(outline(-color|-style|-width)?|box-shadow|border(-.+)?|background(-color)?|text-decoration(-.+)?)$/;

const visibleFocus = rule('visible-focus', (root, report) => {
  let painted = false;
  root.walkRules((node) => {
    if (!FOCUS.test(withoutNegations(node.selector))) return;
    node.walkDecls(INDICATOR, (declaration) => {
      if (!NO_OUTLINE.test(declaration.value)) painted = true;
    });
  });
  if (painted) return;
  root.walkDecls(/^outline(-style|-width)?$/, (declaration) => {
    if (
      NO_OUTLINE.test(declaration.value) &&
      !FOCUS_HOLDER.test(declaration.parent.selector ?? '')
    )
      report(
        declaration,
        'The outline is removed and no :focus-visible rule of this file paints another indicator',
      );
  });
});

const MOVING =
  /(^|\s)(all|transform|translate|scale|rotate|width|height|inline-size|block-size|(max|min)-[\w-]+|top|right|bottom|left|inset[\w-]*|margin[\w-]*|padding[\w-]*|grid-template[\w-]*|flex-basis|clip-path|stroke-dashoffset)(\s|$)/;

const moves = ({ prop, value }) => {
  if (value === 'none') return false;
  if (prop === 'animation' || prop === 'animation-name') return true;
  if (prop === 'scroll-behavior') return value === 'smooth';
  return (
    (prop === 'transition' || prop === 'transition-property') &&
    postcss.list.comma(value).some((layer) => MOVING.test(layer))
  );
};

const MOTION_SETTING = /^(animation|transition|scroll-behavior|--)/;

const reducedMotion = rule('reduced-motion', (root, report) => {
  let honored = false;
  const honor = () => {
    honored = true;
  };
  root.walkAtRules('media', (media) => {
    if (media.params.includes('prefers-reduced-motion'))
      media.walkDecls(MOTION_SETTING, honor);
  });
  // The same preference read by the component, which sets `data-reduced` so that an application
  // can opt into motion; a media query would override that choice.
  root.walkRules(/\[data-reduced\]/, (node) => {
    node.walkDecls(MOTION_SETTING, honor);
  });
  if (honored) return;
  root.walkDecls((declaration) => {
    if (moves(declaration))
      report(
        declaration,
        'This moves and the file has no @media (prefers-reduced-motion) rule that changes it',
      );
  });
});

/**
 * A rule about literal values: `flag` picks the ones a declaration may not write and says why.
 * A `var()` fallback that repeats its token's value is not one of them (see `literals.mjs`).
 */
const literalRule = (name, flag) =>
  rule(name, (root, report) => {
    const file = root.source?.input.file;
    walkValues(root, (declaration) => {
      const found = literalsIn(declaration.prop, declaration.value);
      for (const literal of found) {
        const message = flag(literal, declaration, { file, found });
        if (message) {
          report(declaration, message);
          return;
        }
      }
    });
  });

const durationFromToken = literalRule(
  'duration-from-token',
  ({ kind, text }) =>
    kind === 'time' &&
    `"${text}" is a literal duration; read a --andes-motion-duration-* token`,
);

const zIndexFromToken = literalRule(
  'z-index-from-token',
  ({ kind, text }) =>
    kind === 'layer' &&
    `"${text}" is a literal layer; read a --andes-z-index-* token`,
);

const lengthFromToken = literalRule(
  'length-from-token',
  ({ kind, text }, { prop }) =>
    kind === 'length' &&
    !prop.startsWith('--_') &&
    `"${text}" is a literal length; read a token, or name a length used once in a private --_* property`,
);

/** How many times the value is written: in the published styles, plus this file if it is not one. */
function timesWritten(key, file, found) {
  const { files, counts } = packageCensus();
  const own = files.has(file) ? 0 : found.filter((l) => l.key === key).length;
  return (counts.get(key) ?? 0) + own;
}

const repeatedLiteral = rule('repeated-literal', (root, report) => {
  const file = root.source?.input.file;
  const written = [];
  walkValues(root, (declaration) => {
    for (const literal of literalsIn(declaration.prop, declaration.value))
      written.push({ declaration, literal });
  });
  const found = written.map(({ literal }) => literal);
  for (const { declaration, literal } of written) {
    // Durations and layers have their own rules, which take them even when written once.
    if (literal.kind === 'time' || literal.kind === 'layer') continue;
    if (timesWritten(literal.key, file, found) > 1)
      report(
        declaration,
        `"${literal.text}" is written more than once in the package; a repeated value is a token`,
      );
  }
});

/** `:is(:hover, :focus-visible)`: inside the hover query, the keyboard would lose its half too. */
const HOVER_WITH_FOCUS =
  /:(?:is|where)\((?=[^()]*:hover)(?=[^()]*:focus)[^()]*\)/;

const hoverMedia = rule('hover-media', (root, report) => {
  root.walkRules((node) => {
    if (HOVER_WITH_FOCUS.test(node.selector))
      report(
        node,
        'Write :focus in its own rule: grouped with :hover it is lost where nothing hovers',
      );
    if (
      withoutNegations(node.selector).includes(':hover') &&
      !insideAtRule(node, /^media .*\(hover:\s*hover\)/)
    )
      report(
        node,
        'Put :hover inside @media (hover: hover), so a tap never leaves it stuck',
      );
  });
});

/**
 * Something of this library: the component's own host, a class or element that carries `andes-`, or
 * the attribute of one of its directives (`[andesDropdownMenuTrigger]`).
 */
const SCOPE = /:host(?![\w-])|(^|[\s>+~(.])andes-|\[andes[A-Z]/;

const NG_DEEP = /::ng-deep|\/deep\/|>>>/;

/**
 * `::ng-deep` is bounded by what comes before it, or, when a panel drawn outside the host leaves
 * nothing to put there, by naming a block of the component's own folder (`andes-popconfirm…` in
 * `lib/popconfirm`). Naming another component's class would restyle every one in the application.
 */
function isBounded(selector, file) {
  const at = selector.search(NG_DEEP);
  if (at < 0) return true;
  const clean = withoutNegations(selector).replace(
    /:host-context\([^)]*\)/g,
    '',
  );
  if (SCOPE.test(clean.slice(0, clean.search(NG_DEEP)))) return true;
  const block = `andes-${basename(dirname(file))}`;
  // The class of the block, and not a longer class that only starts like it.
  return clean
    .split(`.${block}`)
    .slice(1)
    .some((after) => !/^[a-zA-Z0-9]/.test(after));
}

const scopedNgDeep = rule('scoped-ng-deep', (root, report) => {
  const file = root.source?.input.file ?? '';
  root.walkRules((node) => {
    if (fullSelectors(node).some((selector) => !isBounded(selector, file)))
      report(
        node,
        '::ng-deep needs :host or an andes-* selector before it, or it styles the whole application',
      );
  });
});

/** Whether the styles of this file belong to a component that does not encapsulate them. */
function isUnencapsulated(file) {
  const uses = (source) => source.includes('ViewEncapsulation.None');
  if (file.endsWith('.ts')) return uses(readFileSync(file, 'utf8'));
  const folder = dirname(file);
  if (!existsSync(folder)) return false;
  const quoted = [`'./${basename(file)}'`, `"./${basename(file)}"`];
  return readdirSync(folder)
    .filter((name) => name.endsWith('.ts'))
    .map((name) => readFileSync(join(folder, name), 'utf8'))
    .some(
      (source) => quoted.some((path) => source.includes(path)) && uses(source),
    );
}

const scopedUnencapsulated = rule('scoped-unencapsulated', (root, report) => {
  const file = root.source?.input.file;
  if (!file || !isUnencapsulated(file)) return;
  root.walkRules((node) => {
    if (insideKeyframes(node)) return;
    const escapes = fullSelectors(node).some(
      (selector) => !SCOPE.test(withoutNegations(selector)),
    );
    if (escapes)
      report(
        node,
        'This component does not encapsulate its styles: every selector needs an andes-* class or element',
      );
  });
});

const noImportant = rule('no-important', (root, report) => {
  root.walkDecls((declaration) => {
    if (declaration.important)
      report(
        declaration,
        '!important cannot be overridden by the application; raise the specificity instead',
      );
  });
});

/** The selector as Angular's style scoping rewrites it, whitespace aside. */
const scoped = (selector) =>
  encapsulateStyle(`${selector}{}`, 'c')
    .replace(/\{[^}]*\}/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .trim();

/*
 * Angular's style scoping reads a literal space as the descendant combinator. A selector the formatter
 * wraps at a combinator loses it: the scoping attribute lands on a part of its own, or a part gets none,
 * and the rule matches something else or nothing. The compiler itself is the judge: a selector is
 * reported when scoping it as written and on one line give different results.
 */
const oneLineSelector = rule('one-line-selector', (root, report) => {
  root.walkRules((node) => {
    if (insideKeyframes(node)) return;
    for (const selector of postcss.list.comma(node.selector)) {
      if (!/[\n\r\t]/.test(selector)) continue;
      const line = selector
        .replace(/\s+/g, ' ')
        .replace(/\( /g, '(')
        .replace(/ \)/g, ')');
      if (scoped(selector) !== scoped(line))
        report(
          node,
          `Angular mis-scopes "${line}" broken across lines; write it on one line under /* prettier-ignore */`,
        );
    }
  });
});

export default [
  colorFromToken,
  noHostMargin,
  noTransitionAll,
  visibleFocus,
  reducedMotion,
  durationFromToken,
  zIndexFromToken,
  lengthFromToken,
  repeatedLiteral,
  hoverMedia,
  scopedNgDeep,
  scopedUnencapsulated,
  noImportant,
  oneLineSelector,
];
