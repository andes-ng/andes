/**
 * The one accessibility exception of the stories, for the stories that draw a nested tree.
 *
 * In the treeview pattern of the WAI-ARIA Authoring Practices a parent `treeitem` contains the
 * `group` of its children, and its name is its own label. axe's
 * `label-content-name-mismatch` (WCAG 2.5.3) reads everything inside the element as its visible
 * label, so it asks an open parent to be named after every descendant. Naming it that way would
 * make each parent announce its whole branch.
 *
 * The rule stays on for every other element, leaves and collapsed parents included.
 */
export const NESTED_TREEITEM_A11Y = {
  config: {
    rules: [
      {
        id: 'label-content-name-mismatch',
        selector: ':not([role="treeitem"][aria-expanded="true"])',
      },
    ],
  },
};
