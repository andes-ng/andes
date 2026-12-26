import {
  afterEveryRender,
  Directive,
  ElementRef,
  inject,
  input,
  booleanAttribute,
  signal,
  type Signal,
} from '@angular/core';

/** The words of a text, as speech input matches them: no case, punctuation or symbols. */
function words(text: string): readonly string[] {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * The accessible name of a control whose text on screen may differ from the name the
 * component gives it. What a person reads has to be part of the name, so speech input can
 * activate the control by saying it (WCAG 2.5.3): when `name` does not already say the
 * visible words, they go in front of it.
 */
export function andesNameWithVisibleText(
  name: string,
  visible: string,
): string {
  const shown = words(visible);
  if (shown.length === 0) {
    return name;
  }
  const named = words(name);
  const said = named.some((_, start) =>
    shown.every((word, offset) => named[start + offset] === word),
  );
  return said ? name : `${visible.replace(/\s+/g, ' ').trim()}, ${name}`;
}

/**
 * Reads the text an element shows after each render, for content a component does not write
 * itself (projected templates, a consumer's item renderer). Call it in an injection context.
 */
export function andesInjectVisibleText(
  enabled: () => boolean = () => true,
): Signal<string> {
  const host = inject<ElementRef<HTMLElement>>(ElementRef);
  const text = signal('');
  afterEveryRender({
    read: () => {
      const element = host.nativeElement;
      // `innerText` spaces the text as it is laid out; DOMs without layout only have the other.
      const shown = enabled() ? (element.innerText ?? element.textContent) : '';
      text.set(shown.trim());
    },
  });
  return text;
}

/**
 * The template form of {@link andesInjectVisibleText}: `#shown="andesVisibleText"` then
 * `shown.text()`. Bind it to `false` where the content is known and nothing has to be read.
 *
 * @internal Part of the components' templates, not public API.
 */
@Directive({ selector: '[andesVisibleText]', exportAs: 'andesVisibleText' })
export class AndesVisibleText {
  readonly andesVisibleText = input(true, { transform: booleanAttribute });
  readonly text = andesInjectVisibleText(() => this.andesVisibleText());
}
