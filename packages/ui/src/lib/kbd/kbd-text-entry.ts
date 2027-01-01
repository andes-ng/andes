/** Where a key is text, or typeahead, and therefore not a command. */
const TEXT_ENTRY = [
  'textarea',
  'select',
  'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"])',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
].join(', ');

/** Whether the key was pressed where it writes or picks text, shadow roots included. */
export function andesIsTextEntry(event: KeyboardEvent): boolean {
  const [target] = event.composedPath();
  return (
    !!target &&
    'closest' in target &&
    (target as Element).closest(TEXT_ENTRY) !== null
  );
}
