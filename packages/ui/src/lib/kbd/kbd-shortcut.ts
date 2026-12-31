import {
  booleanAttribute,
  Directive,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';

import { andesMatchShortcut } from './kbd-match';
import {
  andesParseShortcut,
  canonicalKey,
  type AndesKeyPlatformInput,
} from './kbd-key';

/** How long the next key of a sequence may take. */
const SEQUENCE_TIMEOUT_MS = 1000;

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

const DISABLED =
  ':disabled, [disabled], [data-disabled], [aria-disabled="true"]';

/**
 * Runs `andesShortcutPressed` when its combination or sequence is pressed anywhere in the page:
 * `<andes-button andesShortcut="Mod+S" (andesShortcutPressed)="save()">`.
 *
 * Keys typed in a text field are not taken, unless `andesShortcutInFields` is set and every step
 * holds `Mod`, `Ctrl`, `Meta` or `Alt`, so that nothing being typed is lost. It does nothing while its host, or the control its
 * host renders, is disabled or inside an inert region, or while the host is not in the document
 * (projected content that is not being shown). A match cancels the browser's own action
 * for those keys, and a key another handler has already cancelled is left to it.
 */
@Directive({
  selector: '[andesShortcut]',
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class AndesShortcut {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private recent: KeyboardEvent[] = [];

  readonly shortcut = input.required<string>({ alias: 'andesShortcut' });
  /** Which key `Mod` names; `auto` detects it from the browser. */
  readonly platform = input<AndesKeyPlatformInput>('auto', {
    alias: 'andesShortcutPlatform',
  });
  /** Also run from a text field. Ignored unless every step holds a modifier. */
  readonly inFields = input(false, {
    alias: 'andesShortcutInFields',
    transform: booleanAttribute,
  });
  readonly andesShortcutPressed = output<KeyboardEvent>();

  protected onKeydown(event: KeyboardEvent): void {
    if (event.repeat || event.isComposing) {
      return;
    }
    if (
      event.defaultPrevented ||
      this.isDisabled() ||
      (isTextEntry(event) && !this.runsInFields())
    ) {
      this.recent = [];
      return;
    }
    if (['ctrl', 'meta', 'alt', 'shift'].includes(canonicalKey(event.key))) {
      return;
    }
    const previous = this.recent.at(-1);
    if (
      previous &&
      event.timeStamp - previous.timeStamp > SEQUENCE_TIMEOUT_MS
    ) {
      this.recent = [];
    }
    const steps = andesParseShortcut(this.shortcut()).length;
    this.recent = [...this.recent, event].slice(-Math.max(steps, 1));
    const result = andesMatchShortcut(
      this.shortcut(),
      this.recent,
      this.platform(),
    );
    if (result === 'match') {
      this.recent = [];
      event.preventDefault();
      this.andesShortcutPressed.emit(event);
    }
  }

  private runsInFields(): boolean {
    return (
      this.inFields() &&
      andesParseShortcut(this.shortcut()).every((step) =>
        step.some((key) =>
          ['mod', 'ctrl', 'meta', 'alt'].includes(canonicalKey(key)),
        ),
      )
    );
  }

  private isDisabled(): boolean {
    const element = this.host.nativeElement;
    return (
      !element.isConnected ||
      element.matches(DISABLED) ||
      element.closest('[inert]') !== null ||
      element.querySelector(`:scope > :is(button, a):is(${DISABLED})`) !== null
    );
  }
}

function isTextEntry(event: KeyboardEvent): boolean {
  const [target] = event.composedPath();
  return (
    !!target &&
    'closest' in target &&
    (target as Element).closest(TEXT_ENTRY) !== null
  );
}
