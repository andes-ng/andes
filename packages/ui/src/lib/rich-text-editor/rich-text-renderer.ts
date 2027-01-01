/**
 * How the editor merges a template with data, for its previews, its checks and `renderHtml()`.
 *
 * The editor talks to a renderer through `AndesTemplateRenderer`, so an application can plug in
 * another engine (the one its server sends with) through the `renderer` input or the
 * `ANDES_TEMPLATE_RENDERER` token. The default, `andesTemplateEngineRenderer`, is the library's
 * own template engine (`andesRenderTemplate`, `andesValidateTemplate`, `andesExtractVariables`,
 * `andesSampleDataFromSchema`), with the editor's variable catalogue turned into the engine's schema
 * by `andesTemplateSchema`.
 */
import { InjectionToken } from '@angular/core';

import {
  andesExtractVariables,
  andesRenderTemplate,
  andesSampleDataFromSchema,
  AndesTemplateSchema,
  AndesTemplateVariableSchema,
  AndesTemplateSchemaType,
  andesValidateTemplate,
} from '../template-engine';
import {
  AndesTemplateIssue,
  AndesTemplateIssueKind,
  AndesTemplateVariable,
  AndesTemplateVariableType,
} from './rich-text-template';

export interface AndesTemplateRenderOptions {
  /** `html` (the default) escapes every value for where it lands; `none` writes values as they are. */
  readonly escape?: 'html' | 'text' | 'none' | undefined;
  /** The locale for dates, numbers and currencies. */
  readonly locale?: string | undefined;
  /** What a missing value without a fallback becomes: nothing (default) or its token. */
  readonly missing?: 'empty' | 'keep' | undefined;
}

/** An engine-side finding, without the block it is in (the editor finds that itself). */
export type AndesTemplateEngineIssue = Omit<
  AndesTemplateIssue,
  'blockId' | 'kind'
> & {
  readonly kind: AndesTemplateIssueKind | string;
};

/** The engine the editor previews, checks and merges with. */
export interface AndesTemplateRenderer {
  render(
    source: string,
    data: unknown,
    options?: AndesTemplateRenderOptions,
  ): string;
  /** Engine-side checks of the whole template, merged into the editor's `variableIssues`. */
  validate?(
    source: string,
    variables: readonly AndesTemplateVariable[],
  ): readonly AndesTemplateEngineIssue[];
  /** Every variable path the template reads (`items[].price` inside a loop). */
  variables?(source: string): readonly string[];
  /** Data to preview with when the host gives none. */
  sampleData?(
    variables: readonly AndesTemplateVariable[],
  ): Record<string, unknown>;
}

/** Provides the renderer for every editor below an injector (the `renderer` input wins). */
export const ANDES_TEMPLATE_RENDERER =
  new InjectionToken<AndesTemplateRenderer>('ANDES_TEMPLATE_RENDERER');

function engineType(
  type: AndesTemplateVariableType | undefined,
): AndesTemplateSchemaType {
  switch (type) {
    case 'currency':
      return 'number';
    case 'email':
    case undefined:
      return 'text';
    default:
      return type;
  }
}

function fieldSchema(
  variable: AndesTemplateVariable,
): AndesTemplateVariableSchema {
  const type =
    variable.children && !variable.type ? 'object' : engineType(variable.type);
  const schema: AndesTemplateVariableSchema = {
    type,
    label: variable.label,
    ...(variable.description ? { description: variable.description } : {}),
    ...(variable.required ? { required: true } : {}),
    ...(variable.sample !== undefined ? { example: variable.sample } : {}),
  };
  if (variable.children) {
    const properties = schemaOf(variable.children, '');
    if (type === 'list') {
      schema.items = { type: 'object', properties, open: true };
    } else {
      schema.properties = properties;
      schema.open = true;
    }
  }
  return schema;
}

function schemaOf(
  tree: readonly AndesTemplateVariable[],
  group: string,
): AndesTemplateSchema {
  const out: AndesTemplateSchema = {};
  for (const variable of tree) {
    if (!variable.path) {
      Object.assign(out, schemaOf(variable.children ?? [], variable.label));
      continue;
    }
    // A dotted path (`order.total`) becomes nested objects.
    const keys = variable.path.split('.');
    let node = out;
    keys.forEach((key, i) => {
      if (i === keys.length - 1) {
        const existing = node[key];
        const field = fieldSchema(variable);
        node[key] = existing?.properties
          ? {
              ...field,
              properties: { ...existing.properties, ...field.properties },
            }
          : field;
        if (group) node[key].group = group;
      } else {
        node[key] ??= {
          type: 'object',
          properties: {},
          open: true,
          ...(group ? { group } : {}),
        };
        node[key].properties ??= {};
        node = node[key].properties as AndesTemplateSchema;
      }
    });
  }
  return out;
}

/** The editor's variable catalogue as the engine's schema. */
export function andesTemplateSchema(
  tree: readonly AndesTemplateVariable[],
): AndesTemplateSchema {
  return schemaOf(tree, '');
}

/** The library's template engine behind the editor's renderer interface. */
export const andesTemplateEngineRenderer: AndesTemplateRenderer = {
  render(source, data, options = {}) {
    return andesRenderTemplate(source, data, {
      escape: options.escape ?? 'html',
      missing: options.missing ?? 'empty',
      ...(options.locale ? { locale: options.locale } : {}),
    });
  },
  validate(source, variables) {
    return andesValidateTemplate(source, andesTemplateSchema(variables)).map(
      (issue) => ({
        kind: issue.code,
        message: issue.message,
        severity: issue.severity === 'error' ? 'error' : 'warning',
        ...(issue.path ? { path: issue.path } : {}),
      }),
    );
  },
  variables(source) {
    return andesExtractVariables(source).map((variable) => variable.path);
  },
  sampleData(variables) {
    return andesSampleDataFromSchema(andesTemplateSchema(variables));
  },
};
