/** Roles that take `aria-expanded` (WAI-ARIA 1.2, plus `tab` and `listbox` as popups use them). */
const EXPANDABLE_ROLES = new Set([
  'application',
  'button',
  'checkbox',
  'columnheader',
  'combobox',
  'gridcell',
  'link',
  'listbox',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'row',
  'rowheader',
  'switch',
  'tab',
  'treeitem',
]);

/** Elements whose implicit role takes it. */
const EXPANDABLE_ELEMENTS =
  'button, summary, select, a[href], input[type="button"], input[type="submit"], ' +
  'input[type="reset"], input[type="image"], input[type="checkbox"], input[type="radio"]';

/**
 * Whether `aria-expanded` may be written on an element. A trigger can be anything: a text
 * field that opens a popover on focus, an area that opens a menu on right click. Their roles
 * do not take the state, and assistive technology is free to ignore or misread it there, so
 * only `aria-haspopup` (global) stays.
 *
 * A custom element without a tab stop passes: it is a wrapper around the control that is
 * focused and announced.
 */
export function andesSupportsAriaExpanded(element: Element): boolean {
  const role = element.getAttribute('role');
  if (role !== null) {
    return EXPANDABLE_ROLES.has(role);
  }
  if (element.localName.includes('-')) {
    return !element.hasAttribute('tabindex');
  }
  return element.matches(EXPANDABLE_ELEMENTS);
}
