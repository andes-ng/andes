import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import {
  AndesHoverCard,
  AndesHoverCardContent,
  AndesHoverCardTrigger,
} from '../hover-card';

interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Where a link of the text leads, in an `andes-hover-card`. The links are written by the editor,
 * so none of them can carry the card's trigger: an inert stand-in is laid over the one pointed
 * at, and the pointer's comings and goings are passed on to it, which keeps the card's own
 * delays and lets the pointer travel into the card. The card only says the address.
 */
@Component({
  selector: 'andes-rich-text-link-preview',
  imports: [AndesHoverCard, AndesHoverCardContent, AndesHoverCardTrigger],
  template: `<andes-hover-card align="start" [openDelay]="500">
    <span
      #standIn
      class="andes-rte-link-preview__stand-in"
      andesHoverCardTrigger
      aria-hidden="true"
      [style.left.px]="box().left"
      [style.top.px]="box().top"
      [style.width.px]="box().width"
      [style.height.px]="box().height"
    ></span>
    <ng-template andesHoverCardContent>
      <span class="andes-rte-link-preview__address">{{ address() }}</span>
    </ng-template>
  </andes-hover-card>`,
  styleUrl: './rich-text-link-preview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesRichTextLinkPreview {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly card = viewChild.required(AndesHoverCard);
  private readonly standIn =
    viewChild.required<ElementRef<HTMLElement>>('standIn');

  /** The text whose links are described. */
  readonly surface = input.required<HTMLElement>();

  protected readonly address = signal('');
  protected readonly box = signal<Box>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });
  private link: HTMLAnchorElement | null = null;

  constructor() {
    afterRenderEffect((onCleanup) => {
      const surface = this.surface();
      const listen = <K extends keyof HTMLElementEventMap>(
        type: K,
        handle: (event: HTMLElementEventMap[K]) => void,
      ) => {
        surface.addEventListener(type, handle);
        onCleanup(() => surface.removeEventListener(type, handle));
      };
      listen('pointerover', (event) => this.onPointer(event, 'pointerenter'));
      listen('pointerout', (event) => this.onPointer(event, 'pointerleave'));
      listen('focusin', (event) => {
        if (this.aim(event.target)) this.card().show();
      });
      listen('focusout', () => this.card().hide());
      listen('pointerdown', (event) => {
        // A touch has no hover: the card's own tap handling does not reach the text.
        if (event.pointerType !== 'touch') this.card().hide();
      });
      listen('keydown', () => this.card().hide());
    });
  }

  /** Lays the stand-in over the link the event came from; `false` when it came from none. */
  private aim(target: EventTarget | null): boolean {
    const link = (target as Element | null)?.closest?.<HTMLAnchorElement>(
      'a[href]',
    );
    if (!link) return false;
    if (link !== this.link) this.card().hide();
    this.link = link;
    const at = link.getBoundingClientRect();
    const origin = this.host.nativeElement.getBoundingClientRect();
    this.box.set({
      left: at.left - origin.left,
      top: at.top - origin.top,
      width: at.width,
      height: at.height,
    });
    this.address.set(link.getAttribute('href') ?? '');
    return true;
  }

  private onPointer(
    event: PointerEvent,
    type: 'pointerenter' | 'pointerleave',
  ): void {
    const link = (event.target as Element).closest?.('a[href]');
    // Moving between the parts of one link is neither arriving nor leaving.
    if (!link || link.contains(event.relatedTarget as Node | null)) return;
    if (type === 'pointerenter') this.aim(link);
    this.standIn().nativeElement.dispatchEvent(
      new PointerEvent(type, { pointerType: event.pointerType }),
    );
  }
}
