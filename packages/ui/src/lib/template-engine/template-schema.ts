/** The kinds of value a template variable can hold. */
export type TemplateVariableType =
  'text' | 'number' | 'boolean' | 'date' | 'list' | 'object' | 'image' | 'url';

/** All variable types, in the order a picker lists them. */
export const TEMPLATE_VARIABLE_TYPES: readonly TemplateVariableType[] = [
  'text',
  'number',
  'boolean',
  'date',
  'list',
  'object',
  'image',
  'url',
];

/** What a template expects to find under one name. */
export interface TemplateVariableSchema {
  type: TemplateVariableType;
  /** A human name for pickers and forms ("Customer name"). */
  label?: string;
  description?: string;
  /** The data must provide it. */
  required?: boolean;
  /** A value used for previews (`sampleDataFromSchema`) and shown in pickers. */
  example?: unknown;
  /** Used when the data leaves it out. */
  default?: unknown;
  /** The shape of each item, for a `list`. */
  items?: TemplateVariableSchema;
  /** The fields, for an `object` (or a `list` of objects through `items`). */
  properties?: TemplateSchema;
  /** An `object` that may hold fields the schema does not name. */
  open?: boolean;
  /** A picker group ("Customer", "Order"). */
  group?: string;
}

/** The variables of a template, by name. */
export type TemplateSchema = Record<string, TemplateVariableSchema>;
