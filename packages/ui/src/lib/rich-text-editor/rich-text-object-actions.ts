import type { AndesDropdownMenuItemDef } from '../dropdown-menu';

/** What a context menu offers over an object, and how an entry is run. */
export interface AndesRichTextObjectActions {
  readonly items: readonly AndesDropdownMenuItemDef[];
  run(key: string): void;
}

/** One entry of a menu; `danger` marks the ones that remove something. */
export type AndesRichTextActionEntry = (
  key: string,
  label: string,
  run: () => void,
  danger?: boolean,
) => AndesDropdownMenuItemDef;

/** Collects the entries of a menu together with what each of them does. */
export function andesRichTextActions(
  build: (entry: AndesRichTextActionEntry) => AndesDropdownMenuItemDef[],
): AndesRichTextObjectActions {
  const runs = new Map<string, () => void>();
  const items = build((key, label, run, danger) => {
    runs.set(key, run);
    return { key, label, ...(danger && { variant: 'destructive' as const }) };
  });
  return { items, run: (key) => runs.get(key)?.() };
}
