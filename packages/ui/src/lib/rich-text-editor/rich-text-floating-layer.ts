import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  ElementRef,
  inject,
  input,
  TemplateRef,
} from '@angular/core';
import {
  AndesOverlayPrimitive,
  andesOverlayPreset,
  provideAndesOverlay,
} from '@andes-ng/primitives';

/**
 * A panel that floats under a point of the editor, such as the caret, without taking the focus.
 * The overlay primitive places it, so it turns over or slides back where the window has no room.
 */
@Component({
  selector: 'andes-rich-text-floating-layer',
  template: '',
  styleUrl: './rich-text-floating-layer.css',
  providers: [provideAndesOverlay()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[style.left.px]': 'left()',
    '[style.top.px]': 'top()',
  },
})
export class AndesRichTextFloatingLayer {
  private readonly overlay = inject(AndesOverlayPrimitive);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** The point, in the coordinates of the editor's frame. */
  readonly left = input.required<number>();
  readonly top = input.required<number>();

  private readonly content = contentChild.required(TemplateRef);

  constructor() {
    this.overlay.configure({
      ...andesOverlayPreset('popover'),
      autoFocus: 'none',
      trapFocus: false,
      restoreFocus: false,
      closeOnEscape: false,
      closeOnOutsideClick: false,
      positioning: { kind: 'anchored', side: 'bottom', align: 'start' },
    });
    afterRenderEffect(() => {
      this.left();
      this.top();
      if (this.overlay.isOpen()) {
        this.overlay.updatePosition();
      } else {
        this.overlay.registerAnchor(this.host);
        this.overlay.open(this.content());
      }
    });
  }
}
