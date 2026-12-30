import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCopy, lucideX } from '@ng-icons/lucide';

import { AndesButton } from '../button';
import { ANDES_MARKDOWN } from './markdown-context';

type Highlighter = typeof import('./markdown-highlight');

/** The colouring code is fetched once, the first time any code block names a language. */
let highlighter: Highlighter | null = null;
let loading: Promise<Highlighter> | null = null;

function loadHighlighter(): Promise<Highlighter> {
  loading ??= import('./markdown-highlight').then((module) => {
    highlighter = module;
    return module;
  });
  return loading;
}

/** Code longer than this is shown as written: colouring it would stall the page. */
const MAX_HIGHLIGHTED = 60_000;
const FEEDBACK_MS = 1500;

/**
 * A fenced code block: the language, a copy button, and the code in a focusable scroll region
 * (or wrapped). Colouring is loaded on demand. Internal to `andes-markdown`.
 */
@Component({
  selector: 'andes-markdown-code',
  imports: [AndesButton, NgIcon],
  viewProviders: [provideIcons({ lucideCheck, lucideCopy, lucideX })],
  templateUrl: './markdown-code.html',
  styleUrl: './markdown-code.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'markdown-code',
    '[attr.data-wrap]': 'context.wrapCode() ? "" : null',
  },
})
export class AndesMarkdownCode {
  protected readonly context = inject(ANDES_MARKDOWN);
  private readonly destroyRef = inject(DestroyRef);

  readonly value = input.required<string>();
  readonly language = input('');

  protected readonly state = signal<'idle' | 'copied' | 'failed'>('idle');
  private readonly module = signal<Highlighter | null>(highlighter);
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly shownLanguage = computed(() => {
    const language = this.language();
    return language === 'text' || language === 'plaintext' || language === 'txt'
      ? ''
      : language;
  });

  /** The coloured tokens, or `null` while the colouring loads or when there is none. */
  protected readonly tokens = computed(() => {
    const module = this.module();
    const language = this.language();
    const value = this.value();
    if (
      !module ||
      !language ||
      !this.context.highlight() ||
      value.length > MAX_HIGHLIGHTED
    ) {
      return null;
    }
    return module.highlightCode(value, language);
  });

  protected readonly regionLabel = computed(() =>
    this.context
      .resolvedLabels()
      .codeBlock.replace('{language}', this.shownLanguage() || 'Code')
      .trim(),
  );

  protected readonly buttonLabel = computed(() => {
    const labels = this.context.resolvedLabels();
    switch (this.state()) {
      case 'copied':
        return labels.copied;
      case 'failed':
        return labels.copyFailed;
      default:
        return labels.copy;
    }
  });

  protected readonly icon = computed(() => {
    switch (this.state()) {
      case 'copied':
        return 'lucideCheck';
      case 'failed':
        return 'lucideX';
      default:
        return 'lucideCopy';
    }
  });

  constructor() {
    effect(() => {
      if (this.context.highlight() && this.language() && !this.module()) {
        loadHighlighter()
          .then((module) => this.module.set(module))
          .catch(() => undefined);
      }
    });
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  protected async copy(): Promise<void> {
    const ok = await this.context.copy({
      kind: 'code',
      text: this.value(),
      ...(this.language() && { language: this.language() }),
    });
    this.state.set(ok ? 'copied' : 'failed');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.state.set('idle'), FEEDBACK_MS);
  }
}
