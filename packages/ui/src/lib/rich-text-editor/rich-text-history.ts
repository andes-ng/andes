import { AndesRichTextState } from './rich-text-model';

/** How a change is recorded: changes of the same kind close together form one undo step. */
export type AndesRichTextChangeKind =
  'typing' | 'delete' | 'format' | 'structure' | 'paste' | 'external';

const COALESCED: readonly AndesRichTextChangeKind[] = ['typing', 'delete'];

/**
 * Undo and redo over snapshots of the document. States are immutable, so a snapshot is a
 * reference; a run of typing (or of deleting) within `window` ms is a single step, and any
 * other change - a format, a block change, a paste - is its own step.
 */
export class AndesRichTextHistory {
  private past: AndesRichTextState[] = [];
  private future: AndesRichTextState[] = [];
  private lastKind: AndesRichTextChangeKind | null = null;
  private lastTime = 0;

  constructor(
    private readonly limit = 200,
    private readonly window = 1000,
  ) {}

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  /** Notes that `before` was replaced by a new state through a change of this kind. */
  record(
    before: AndesRichTextState,
    kind: AndesRichTextChangeKind,
    now: number,
  ): void {
    const continues =
      COALESCED.includes(kind) &&
      this.lastKind === kind &&
      now - this.lastTime <= this.window &&
      this.past.length > 0;
    if (!continues) {
      this.past.push(before);
      if (this.past.length > this.limit) {
        this.past.shift();
      }
    }
    this.future = [];
    this.lastKind = kind;
    this.lastTime = now;
  }

  /** Ends the current run of typing, so the next keystroke starts a new step. */
  breakCoalescing(): void {
    this.lastKind = null;
  }

  undo(current: AndesRichTextState): AndesRichTextState | null {
    const previous = this.past.pop();
    if (!previous) {
      return null;
    }
    this.future.push(current);
    this.lastKind = null;
    return previous;
  }

  redo(current: AndesRichTextState): AndesRichTextState | null {
    const next = this.future.pop();
    if (!next) {
      return null;
    }
    this.past.push(current);
    this.lastKind = null;
    return next;
  }

  clear(): void {
    this.past = [];
    this.future = [];
    this.lastKind = null;
  }
}
