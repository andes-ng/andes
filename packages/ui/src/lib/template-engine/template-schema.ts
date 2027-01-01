/** The kinds of value a template variable can hold. */
export type AndesTemplateSchemaType =
  'text' | 'number' | 'boolean' | 'date' | 'list' | 'object' | 'image' | 'url';

/** All variable types, in the order a picker lists them. */
export const ANDES_TEMPLATE_SCHEMA_TYPES: readonly AndesTemplateSchemaType[] = [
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
export interface AndesTemplateVariableSchema {
  type: AndesTemplateSchemaType;
  /** A human name for pickers and forms ("Customer name"). */
  label?: string | undefined;
  description?: string | undefined;
  /** The data must provide it. */
  required?: boolean | undefined;
  /** A value used for previews (`andesSampleDataFromSchema`) and shown in pickers. */
  example?: unknown | undefined;
  /** Used when the data leaves it out. */
  default?: unknown | undefined;
  /** The shape of each item, for a `list`. */
  items?: AndesTemplateVariableSchema | undefined;
  /** The fields, for an `object` (or a `list` of objects through `items`). */
  properties?: AndesTemplateSchema | undefined;
  /** An `object` that may hold fields the schema does not name. */
  open?: boolean | undefined;
  /** A picker group ("Customer", "Order"). */
  group?: string | undefined;
}

/** The variables of a template, by name. */
export type AndesTemplateSchema = Record<string, AndesTemplateVariableSchema>;
