import { provideIcons } from '@ng-icons/core';
import {
  lucideChevronDown,
  lucideChevronsUpDown,
  lucideSearch,
  lucideSlidersHorizontal,
} from '@ng-icons/lucide';

/** What the collapsible story pages share. Internal to the stories: never published. */

export const collapsibleIcons = provideIcons({
  lucideChevronDown,
  lucideChevronsUpDown,
  lucideSearch,
  lucideSlidersHorizontal,
});

/** Demo-only layout; the component ships no chrome. The chevron turns with the trigger's state. */
export const COLLAPSIBLE_STORY_STYLES = [
  `
  .panel { display: block; box-sizing: border-box; width: 24rem; max-width: calc(100vw - 2rem); font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-foreground); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
  .row h4 { margin: 0; font-size: 0.875rem; font-weight: 600; }
  .item { display: block; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); padding: 0.5rem 0.75rem; margin-top: 0.5rem; }
  .body { padding-top: 0.5rem; color: var(--andes-color-muted-foreground); }
  .body p { margin: 0 0 0.5rem; }
  .chevron { transition: transform var(--andes-motion-duration-slow) var(--andes-motion-ease-in-out); }
  [data-state='open'] > .chevron, andes-button[data-state='open'] .chevron { transform: rotate(180deg); }
  @media (prefers-reduced-motion: reduce) { .chevron { transition: none; } }
  `,
];

export const CHEVRON = `<ng-icon class="chevron" slot="icon-end" name="lucideChevronDown" aria-hidden="true" />`;
