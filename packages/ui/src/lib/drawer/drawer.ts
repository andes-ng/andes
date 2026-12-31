import {
  AndesOverlayContentPrimitive,
  AndesSwipeDismissPrimitive,
  provideAndesOverlay,
  type AndesOverlayEdge,
} from '@andes-ng/primitives';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';

import {
  ANDES_EDGE_PANEL,
  AndesEdgePanel,
  AndesEdgePanelLazyOutlet,
  type AndesEdgePanelLength,
} from '../sheet';

/**
 * A bottom-anchored panel (the bottom-sheet pattern).
 *
 * Shares its whole behavior with `AndesSheet` (same overlay primitive, `drawer`
 * preset, dismissal, slide-out, `size`/`height`, `push`, `loading`, lazy
 * content…); only the edge is fixed to `bottom`, since a drawer is specifically
 * the bottom-sheet pattern. Use `AndesSheet` for the other three edges.
 *
 * Dragging the handle or the header down closes it (`swipeToDismiss`), and `snapPoints`
 * lets it rest at several heights.
 *
 * ```html
 * <andes-drawer>
 *   <button andesDrawerTrigger>Open</button>
 *
 *   <andes-drawer-header>
 *     <andes-drawer-title>Move goal</andes-drawer-title>
 *     <andes-drawer-description>Set your daily activity goal.</andes-drawer-description>
 *   </andes-drawer-header>
 *
 *   <p>Body content…</p>
 *
 *   <andes-drawer-footer>
 *     <button andesDrawerClose>Cancel</button>
 *   </andes-drawer-footer>
 * </andes-drawer>
 * ```
 *
 * Styling hooks, settable on the panel via `panelClass` or globally:
 * `--andes-drawer-size` (height; default 378px), `--andes-drawer-padding`
 * (header/body/footer padding), `--andes-drawer-push-distance` and
 * `--andes-drawer-gutter` (viewport height the panel always leaves uncovered on
 * a short screen; default 40px).
 */
@Component({
  selector: 'andes-drawer',
  viewProviders: [provideIcons({ lucideX })],
  imports: [
    AndesOverlayContentPrimitive,
    AndesSwipeDismissPrimitive,
    NgIcon,
    NgTemplateOutlet,
    AndesEdgePanelLazyOutlet,
  ],
  providers: [
    provideAndesOverlay(),
    { provide: ANDES_EDGE_PANEL, useExisting: AndesDrawer },
  ],
  templateUrl: './drawer.html',
  styleUrl: './drawer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesDrawer extends AndesEdgePanel {
  /**
   * Whether dragging the handle or the header down closes the drawer. Unset, it follows
   * `closeOnOutsideClick`: a drawer that ignores the backdrop is not dragged away either.
   */
  readonly swipeToDismiss = input<boolean | null>(null);
  /**
   * The shares of the viewport height the drawer rests at, such as `[0.4, 0.9]`. It opens at
   * the first one and is as tall as the largest.
   */
  readonly snapPoints = input<readonly number[]>([]);
  /** The snap point the drawer rests at. Two-way bindable. */
  readonly activeSnapPoint = model<number | null>(null);
  /** Accessible name of the handle, which moves between snap points. */
  readonly handleLabel = input('Change panel height');

  private readonly swipe = viewChild(AndesSwipeDismissPrimitive);

  protected readonly canSwipeAway = computed(
    () => this.swipeToDismiss() ?? this.closeOnOutsideClick(),
  );
  protected readonly swipeable = computed(
    () => this.canSwipeAway() || this.snapPoints().length > 0,
  );
  protected readonly drawerSize = computed(() => {
    const points = this.snapPoints();
    return points.length ? `${Math.max(...points) * 100}dvh` : this.panelSize();
  });

  protected nextSnapPoint(): void {
    const points = this.snapPoints();
    const current = this.activeSnapPoint() ?? points[0];
    const index = current === undefined ? -1 : points.indexOf(current);
    this.activeSnapPoint.set(points[(index + 1) % points.length] ?? null);
  }

  protected onSwipeProgress(progress: number | null): void {
    const backdrop = this.overlay.backdropElement();
    if (!backdrop) {
      return;
    }
    if (progress === null) {
      backdrop.style.removeProperty('opacity');
      backdrop.style.removeProperty('transition');
    } else {
      backdrop.style.setProperty('transition', 'none');
      backdrop.style.setProperty('opacity', String(1 - progress));
    }
  }

  protected override onCloseRefused(): void {
    this.swipe()?.restore();
  }

  protected panelEdge(): AndesOverlayEdge {
    return 'bottom';
  }

  protected explicitSize(): AndesEdgePanelLength | null {
    return this.height();
  }
}
