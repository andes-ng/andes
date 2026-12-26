import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  signal,
  untracked,
  DOCUMENT,
} from '@angular/core';
import clsx from 'clsx';

import {
  AndesSkeletonAvatar,
  AndesSkeletonAvatarShape,
} from './skeleton-avatar';
import {
  AndesSkeletonAnimation,
  AndesSkeletonDirection,
  AndesSkeletonRadius,
  AndesSkeletonSemanticValue,
  AndesSkeletonSize,
  AndesSkeletonStyle,
  animationClass,
  indexAttribute,
  radiusValue,
  resolveAnimation,
  resolveSemantic,
  rowWidths,
  staggerAttribute,
  staggerStep,
  toCssSize,
  toStyleMap,
} from './skeleton-utils';

export type AndesSkeletonShape = 'text' | 'circular' | 'rectangular';

export interface AndesSkeletonAvatarConfig {
  /** A named step of the shared scale (`lg`, 40px, by default) or a number of pixels. */
  size?: AndesSkeletonSize | number;
  shape?: AndesSkeletonAvatarShape;
  /** Shimmers (or, with `false`, stills) the avatar on its own, apart from the other bars. */
  active?: boolean;
}

export interface AndesSkeletonTitleConfig {
  /** Numbers are pixels. */
  width?: number | string;
}

export interface AndesSkeletonParagraphConfig {
  rows?: number;
  /**
   * An array sets each row's width in order; a single value sets only the LAST row's width,
   * so the paragraph ends on a shorter line. Numbers are pixels.
   */
  width?: number | string | (number | string)[];
}

/** The parts of the composite placeholder a `classNames` / `styles` input can target. */
export type AndesSkeletonSlot =
  'root' | 'header' | 'section' | 'avatar' | 'title' | 'paragraph';

/** The composite placeholder's current inputs, handed to a `classNames` / `styles` function. */
export interface AndesSkeletonProps {
  loading: boolean;
  active: boolean;
  animation: AndesSkeletonAnimation;
  direction: AndesSkeletonDirection;
  reverse: boolean;
  /** Milliseconds between one bar's animation and the next, 0 when the bars move together. */
  stagger: number;
  radius: AndesSkeletonRadius | undefined;
  round: boolean;
  avatar: boolean | AndesSkeletonAvatarConfig;
  title: boolean | AndesSkeletonTitleConfig;
  paragraph: boolean | AndesSkeletonParagraphConfig;
}

export type AndesSkeletonClassNames = AndesSkeletonSemanticValue<
  Partial<Record<AndesSkeletonSlot, string>>,
  AndesSkeletonProps
>;

export type AndesSkeletonStyles = AndesSkeletonSemanticValue<
  Partial<Record<AndesSkeletonSlot, AndesSkeletonStyle>>,
  AndesSkeletonProps
>;

/** How long the placeholder takes to fade out over kept content - the CSS transition's length. */
const FADE_MS = 200;

function prefersReducedMotion(document: Document): boolean {
  return !!document.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
}

type SectionInput<T> = boolean | T | string | null | undefined;

/** `true`/`false`, a bare attribute (`<andes-skeleton avatar>`), or a config object. */
function sectionAttribute<T extends object>(
  value: SectionInput<T>,
): boolean | T {
  return typeof value === 'object' && value !== null
    ? value
    : booleanAttribute(value);
}

/** Drops `undefined` keys so `{ rows: 4, width: undefined }` doesn't erase a default width. */
function definedOnly<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

@Component({
  selector: 'andes-skeleton',
  imports: [AndesSkeletonAvatar, NgTemplateOutlet],
  templateUrl: './skeleton.html',
  styleUrls: ['./skeleton-fill.css', './skeleton.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Block mode (legacy `shape` API) is a single decorative bar, hidden from assistive tech as
    // before - a consumer composing several bars provides its own loading status around them.
    //
    // Composite mode owns that loading status itself: while the placeholder shows, the host
    // carries one visually hidden status text (`loadingLabel`); every placeholder bar below it is
    // aria-hidden. The host is deliberately NOT aria-busy - screen readers may hold back
    // announcements from inside a busy region, which would silence the status text. Once
    // `loading` is false the host is a plain wrapper around the real content, with nothing hidden.
    '[attr.aria-hidden]': 'isBlock() ? "true" : null',
    // `title` is an input here (the title bar config), not a tooltip - a bare `title` attribute
    // must not leave an empty native tooltip on the host.
    '[attr.title]': 'null',
  },
})
export class AndesSkeleton {
  // --- Composite API ---------------------------------------------------------------------------

  /** Shows the placeholder while true; renders the projected content once false. */
  readonly loading = input(true, { transform: booleanAttribute });
  /**
   * Milliseconds `loading` must last before the placeholder appears; until then the projected
   * content shows as it is. A load that finishes sooner never flashes a placeholder.
   */
  readonly delay = input(0, { transform: numberAttribute });
  /**
   * Milliseconds the placeholder stays once it has appeared, even if `loading` ends sooner, so a
   * load that finishes just after the placeholder showed does not blink.
   */
  readonly minDuration = input(0, { transform: numberAttribute });
  /**
   * Keeps the projected content in the page, invisible, while the placeholder shows, so the
   * placeholder takes at least the content's room and nothing jumps when it arrives. The content
   * then fades in over the placeholder instead of replacing it. Without it the content is not
   * in the page while loading.
   */
  readonly keepContent = input(false, { transform: booleanAttribute });
  /** Shimmer animation (ignored under `prefers-reduced-motion: reduce`). */
  readonly active = input(false, { transform: booleanAttribute });
  /**
   * Picks the animation by name - `shimmer`, `pulse` or `none` - and wins over `active`, which
   * is the shorthand for `'shimmer'`. Ignored under `prefers-reduced-motion: reduce`.
   */
  readonly animation = input<AndesSkeletonAnimation | undefined>(undefined);
  /**
   * The axis the shimmer travels along: `horizontal` (the default) sweeps in reading direction,
   * left to right and right to left under RTL; `vertical` sweeps from top to bottom in every
   * direction of text. Only the shimmer has a direction.
   */
  readonly direction = input<AndesSkeletonDirection>('horizontal');
  /** Runs the shimmer the other way: against the reading direction, or from bottom to top. */
  readonly reverse = input(false, { transform: booleanAttribute });
  /**
   * Starts each bar's animation a little after the one above it, so the shimmer or pulse ripples
   * down the placeholder instead of moving in lockstep. A number is the milliseconds between two
   * bars, a bare attribute is 100; `--andes-skeleton-stagger` tunes the step for a whole subtree.
   */
  readonly stagger = input(0, { transform: staggerAttribute });
  /**
   * Rounds the corners of the title and paragraph bars (and of the single bar of block mode) to a
   * step of the radius scale; it wins over `round`.
   */
  readonly radius = input<AndesSkeletonRadius | undefined>(undefined);
  readonly avatar = input<
    boolean | AndesSkeletonAvatarConfig,
    SectionInput<AndesSkeletonAvatarConfig>
  >(false, { transform: sectionAttribute });
  readonly title = input<
    boolean | AndesSkeletonTitleConfig,
    SectionInput<AndesSkeletonTitleConfig>
  >(true, { transform: sectionAttribute });
  readonly paragraph = input<
    boolean | AndesSkeletonParagraphConfig,
    SectionInput<AndesSkeletonParagraphConfig>
  >(true, { transform: sectionAttribute });
  /** Fully rounded title and paragraph bars. */
  readonly round = input(false, { transform: booleanAttribute });
  /** Visually hidden status text announced while the placeholder shows. */
  readonly loadingLabel = input('Loading…');
  /**
   * Visually hidden status text announced when the placeholder gives way to the content (for
   * example `Profile loaded`). Empty by default: nothing is announced when loading ends. With a
   * label, the status element stays in the page for good, which is what makes screen readers
   * announce the change reliably.
   */
  readonly loadedLabel = input('');
  /**
   * Extra classes for the `root`, `header`, `section`, `avatar`, `title` and `paragraph` parts, as
   * an object or as a function of the current inputs.
   */
  readonly classNames = input<AndesSkeletonClassNames | undefined>(undefined);
  /**
   * Inline styles for the same parts as `classNames`, as an object or as a function of the
   * current inputs. Numbers are pixels.
   */
  readonly styles = input<AndesSkeletonStyles | undefined>(undefined);

  // --- Block (original single-bar) API ---------------------------------------------------------
  // Setting `shape` switches the component to the original single-bar rendering, unchanged:
  // same DOM, same default sizes, same pulse animation controlled by `animated`.

  readonly shape = input<AndesSkeletonShape | undefined>(undefined);
  readonly width = input<string | number | undefined>(undefined);
  readonly height = input<string | number | undefined>(undefined);
  readonly animated = input(true, { transform: booleanAttribute });
  /**
   * Block mode only: the bar's place in a group of bars. Its pulse starts `index` steps (100ms,
   * or `--andes-skeleton-stagger`) after the first one, so a column of bars ripples down.
   */
  readonly index = input(0, { transform: indexAttribute });

  protected readonly isBlock = computed(() => this.shape() !== undefined);

  protected readonly blockClasses = computed(() =>
    clsx(
      'andes-skeleton',
      'andes-skeleton-fill',
      `andes-skeleton--${this.shape()}`,
      !this.animated() && 'andes-skeleton--static',
    ),
  );

  protected readonly blockIndex = computed(() =>
    this.index() > 0 ? this.index() : null,
  );

  protected readonly radiusStyle = computed(() => radiusValue(this.radius()));

  protected readonly widthStyle = computed(() => toCssSize(this.width()));
  protected readonly heightStyle = computed(() => toCssSize(this.height()));

  // --- When the placeholder shows ---------------------------------------------------------------
  // Without `delay` and `minDuration` the placeholder is exactly `loading`. With them, `shown`
  // follows `loading` through two timers: it turns on `delay` ms after loading starts and off
  // `minDuration` ms after it appeared. A linked signal, so its first value is right on the very
  // first render (no frame of content before the placeholder).

  private readonly shown = linkedSignal<
    { loading: boolean; delay: number; minDuration: number },
    boolean
  >({
    source: () => ({
      loading: this.loading(),
      delay: this.delay(),
      minDuration: this.minDuration(),
    }),
    computation: (source, previous) => {
      if (source.loading) {
        return source.delay > 0 ? (previous?.value ?? false) : true;
      }
      return source.minDuration > 0 ? (previous?.value ?? false) : false;
    },
  });

  /** Whether the placeholder is up at this moment. */
  protected readonly showPlaceholder = this.shown;

  /** The placeholder fading out over freshly arrived content (`keepContent` only). */
  private readonly leaving = signal(false);

  protected readonly placeholderMounted = computed(
    () => this.shown() || this.leaving(),
  );

  protected readonly isLeaving = computed(
    () => this.leaving() && !this.shown(),
  );

  private shownSince = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const document = inject(DOCUMENT);

    // The two timers behind `shown`.
    effect((onCleanup) => {
      const loading = this.loading();
      const delay = this.delay();
      const minDuration = this.minDuration();
      const shown = untracked(this.shown);
      let timer: ReturnType<typeof setTimeout> | undefined;
      if (loading && !shown && delay > 0) {
        timer = setTimeout(() => this.shown.set(true), delay);
      } else if (!loading && shown && minDuration > 0) {
        const left = minDuration - (Date.now() - this.shownSince);
        timer = setTimeout(() => this.shown.set(false), Math.max(0, left));
      }
      onCleanup(() => clearTimeout(timer));
    });

    // When the placeholder was last put up, for `minDuration`; and the fade-out that follows it
    // when the content is kept in the page.
    let wasShown = false;
    let leaveTimer: ReturnType<typeof setTimeout> | undefined;
    effect(() => {
      const shown = this.shown();
      const keep = this.keepContent();
      untracked(() => {
        clearTimeout(leaveTimer);
        if (shown && !wasShown) {
          this.shownSince = Date.now();
        }
        if (!shown && wasShown && keep && !prefersReducedMotion(document)) {
          this.leaving.set(true);
          leaveTimer = setTimeout(() => this.leaving.set(false), FADE_MS);
        } else {
          this.leaving.set(false);
        }
        wasShown = shown;
      });
    });
    destroyRef.onDestroy(() => clearTimeout(leaveTimer));
  }

  /** The status text for assistive technology: what is loading, or what just loaded. */
  protected readonly statusText = computed(() =>
    this.isBlock()
      ? ''
      : this.shown()
        ? this.loadingLabel()
        : this.loading()
          ? ''
          : this.loadedLabel(),
  );

  // Section defaults are chosen so a bare <andes-skeleton /> looks balanced: the title
  // shortens and the paragraph gets fewer rows as more sections share the space.

  /** What actually runs: an explicit `animation`, else the shimmer when `active`. */
  protected readonly animationMode = computed(() =>
    resolveAnimation(this.animation(), this.active()),
  );

  protected readonly avatarConfig = computed(
    (): {
      size: AndesSkeletonSize | number;
      shape: AndesSkeletonAvatarShape;
      animation: AndesSkeletonAnimation;
    } | null => {
      const avatar = this.avatar();
      if (!avatar) {
        return null;
      }
      const hasSquareDefault = !!this.title() && !this.paragraph();
      const config = {
        size: 'lg' as AndesSkeletonSize | number,
        shape: (hasSquareDefault
          ? 'square'
          : 'circle') as AndesSkeletonAvatarShape,
        ...(avatar === true ? {} : definedOnly(avatar)),
      };
      const mode = this.animationMode();
      return {
        size: config.size,
        shape: config.shape,
        // An avatar's own `active` overrides the placeholder's animation for that avatar alone.
        animation:
          config.active === undefined
            ? mode
            : config.active
              ? mode === 'none'
                ? 'shimmer'
                : mode
              : 'none',
      };
    },
  );

  protected readonly titleWidth = computed((): string | undefined | null => {
    const title = this.title();
    if (!title) {
      return null;
    }
    const hasAvatar = !!this.avatar();
    const hasParagraph = !!this.paragraph();
    const defaultWidth = hasParagraph ? (hasAvatar ? '50%' : '38%') : undefined;
    const width = title === true ? undefined : title.width;
    return toCssSize(width ?? defaultWidth);
  });

  /** One entry per paragraph row: its CSS width, or undefined for full width. */
  protected readonly paragraphRows = computed((): (string | undefined)[] => {
    const paragraph = this.paragraph();
    if (!paragraph) {
      return [];
    }
    const hasAvatar = !!this.avatar();
    const hasTitle = !!this.title();
    const config: AndesSkeletonParagraphConfig = {
      rows: !hasAvatar && hasTitle ? 3 : 2,
      ...(!hasAvatar || !hasTitle ? { width: '61%' } : {}),
      ...(paragraph === true ? {} : definedOnly(paragraph)),
    };
    return rowWidths(config.rows ?? 0, config.width);
  });

  private readonly barAnimationClass = computed(() =>
    animationClass(this.animationMode(), {
      direction: this.direction(),
      reverse: this.reverse(),
    }),
  );

  /** The step between two bars, as the CSS time of `--andes-skeleton-stagger`. */
  protected readonly staggerStyle = computed(() => staggerStep(this.stagger()));

  /** Where the paragraph rows start counting: after the title, when there is one. */
  protected readonly rowOffset = computed(() =>
    this.titleWidth() === null ? 0 : 1,
  );

  /** The step count of a paragraph row, or null while the bars move together. */
  protected rowIndex(row: number): number | null {
    return this.stagger() > 0 ? row + this.rowOffset() : null;
  }

  protected readonly titleClass = computed(() =>
    clsx(
      'andes-skeleton-composite__title',
      'andes-skeleton-fill',
      this.barAnimationClass(),
      this.parts().classNames.title,
    ),
  );

  protected readonly rowClass = computed(() =>
    clsx(
      'andes-skeleton-composite__row',
      'andes-skeleton-fill',
      this.barAnimationClass(),
    ),
  );

  private readonly semanticProps = computed((): AndesSkeletonProps => ({
    loading: this.loading(),
    active: this.active(),
    animation: this.animationMode(),
    direction: this.direction(),
    reverse: this.reverse(),
    stagger: this.stagger(),
    radius: this.radius(),
    round: this.round(),
    avatar: this.avatar(),
    title: this.title(),
    paragraph: this.paragraph(),
  }));

  /** The resolved `classNames` / `styles`: classes per part, style maps per part. */
  protected readonly parts = computed(() => {
    const props = this.semanticProps();
    const classNames = resolveSemantic(this.classNames(), props) ?? {};
    const styles = resolveSemantic(this.styles(), props) ?? {};
    return {
      classNames,
      styles: {
        root: toStyleMap(styles.root),
        header: toStyleMap(styles.header),
        section: toStyleMap(styles.section),
        title: toStyleMap(styles.title),
        paragraph: toStyleMap(styles.paragraph),
      },
      // The avatar is a placeholder element of its own: its parts are `root` and `content`.
      avatarClassNames:
        classNames.avatar === undefined ? {} : { content: classNames.avatar },
      avatarStyles:
        styles.avatar === undefined ? {} : { content: styles.avatar },
    };
  });

  protected readonly classes = computed(() =>
    clsx(
      'andes-skeleton-composite',
      this.avatar() && 'andes-skeleton-composite--with-avatar',
      this.round() && 'andes-skeleton-composite--round',
      this.parts().classNames.root,
    ),
  );
}
