import { provideAndesOverlay } from '@andes-ng/primitives';
import { OverlayContainer } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  input,
  TemplateRef,
  viewChild,
} from '@angular/core';

import { AndesPopoverBase, andesPopoverRenderable } from './popover-base';
import { AndesPopoverOverlayContainer } from './popover-container';
import { AndesPopoverContent } from './popover-content';
import type { AndesPopoverContentInput } from './popover-types';

/**
 * Non-modal floating panel anchored to a trigger element.
 *
 * `AndesPopover` owns the shared `AndesOverlayPrimitive` instance (portal, anchored
 * positioning, escape/outside-click dismissal, focus-in-without-trapping) and
 * exposes it to its content-projected parts:
 *
 * - `[andesPopoverTrigger]` — put on whatever element should open it.
 * - `<andes-popover-content>` — wraps a free-form panel body. Optional: with only
 *   the `title`/`content` inputs, a panel is rendered for you.
 * - `[andesPopoverHeader]`, `[andesPopoverTitle]`, `[andesPopoverDescription]` —
 *   composable parts for a panel's copy. Title and description register their
 *   ids, so the panel gets `aria-labelledby`/`aria-describedby` automatically.
 * - `[andesPopoverClose]` — closes the panel from inside it.
 *
 * ```html
 * <andes-popover placement="rightTop" title="Details" [content]="body" trigger="hover">
 *   <button andes-button andesPopoverTrigger>Open</button>
 * </andes-popover>
 * <ng-template #body>Rich <strong>content</strong></ng-template>
 * ```
 *
 * ```html
 * <andes-popover>
 *   <button andes-button andesPopoverTrigger>Dimensions</button>
 *   <andes-popover-content>
 *     <div andesPopoverHeader>
 *       <h3 andesPopoverTitle>Dimensions</h3>
 *       <p andesPopoverDescription>Set the dimensions for the layer.</p>
 *     </div>
 *     <button type="button" andesPopoverClose>Done</button>
 *   </andes-popover-content>
 * </andes-popover>
 * ```
 *
 * `open` is a `model()`, so it works both uncontrolled (default `false`, driven by
 * the trigger) and controlled (`[(open)]="visible"` from a parent); `(openChange)`
 * reports every change the popover makes itself.
 *
 * Focus: click/context-menu/programmatic opens move focus to the first tabbable
 * element in the panel (not trapped) and return it to the trigger on close;
 * hover/focus opens leave focus where it is.
 */
@Component({
  selector: 'andes-popover',
  imports: [AndesPopoverContent],
  providers: [
    { provide: OverlayContainer, useClass: AndesPopoverOverlayContainer },
    provideAndesOverlay(),
    { provide: AndesPopoverBase, useExisting: AndesPopover },
  ],
  templateUrl: './popover.html',
  styleUrl: './popover.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `title` is also a global HTML attribute: left on the host, a static
    // `title="..."` would show the browser's native tooltip over the trigger.
    '[attr.title]': 'null',
  },
})
export class AndesPopover extends AndesPopoverBase {
  /**
   * Panel header: text, a template or a function returning either. Labels the dialog
   * (`aria-labelledby`). A template receives `let-close` to dismiss the panel.
   */
  readonly title = input<AndesPopoverContentInput>(undefined);
  /** Panel body: text, a template or a function returning either. Rendered below the title. */
  readonly content = input<AndesPopoverContentInput>(undefined);

  protected readonly panelTemplate = viewChild<TemplateRef<unknown>>('panel');

  /** Whether the consumer projected its own `<andes-popover-content>`. */
  protected readonly projectedContent = contentChild(AndesPopoverContent);

  override readonly panelTitle = computed(() =>
    andesPopoverRenderable(this.title(), this.templateContext),
  );
  override readonly panelBody = computed(() =>
    andesPopoverRenderable(this.content(), this.templateContext),
  );
  // The `title` input and a composed `[andesPopoverTitle]` can coexist; both
  // then name the panel, input first. A dialog needs a name, so without either it
  // takes its trigger's.
  override readonly panelLabelledBy = computed(
    () =>
      [this.panelTitle() ? this.titleId : null, this.titlePartId()]
        .filter(Boolean)
        .join(' ') || this.triggerId(),
  );
  override readonly panelDescribedBy = computed(() => this.descriptionPartId());
}
