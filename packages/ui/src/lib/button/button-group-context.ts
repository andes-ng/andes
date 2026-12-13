import { InjectionToken } from '@angular/core';
import type { Signal } from '@angular/core';

// Type-only imports: the button reads this token at run time and the group provides it, so
// the token lives here and neither of the two files has to import the other to run.
import type { AndesButton, AndesButtonSize } from './button';

export type AndesButtonGroupOrientation = 'horizontal' | 'vertical';

/** What a button reads from the group that contains it. */
export interface AndesButtonGroupContext {
  readonly size: Signal<AndesButtonSize | undefined>;
  /** When `true`, every button in the group is disabled. */
  readonly disabled?: Signal<boolean>;
  /** When `true`, the group is one tab stop and arrow keys move between its buttons. */
  readonly roving?: Signal<boolean>;
  /** Whether `button` is the one button of a roving group that sits in the tab sequence. */
  isTabStop?(button: AndesButton): boolean;
}

export const ANDES_BUTTON_GROUP = new InjectionToken<AndesButtonGroupContext>(
  'ANDES_BUTTON_GROUP',
);
