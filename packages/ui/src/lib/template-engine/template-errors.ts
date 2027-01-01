import type {
  AndesTemplateSourceIssue,
  AndesTemplateLocation,
  AndesTemplatePosition,
} from './template-ast';
import { present } from './present';

/** Turns offsets into line and column numbers (both from 1) for one source text. */
export class AndesTemplateLineMap {
  private readonly starts: number[] = [0];

  constructor(readonly source: string) {
    for (let i = 0; i < source.length; i++) {
      if (source.charCodeAt(i) === 10) {
        this.starts.push(i + 1);
      }
    }
  }

  position(offset: number): AndesTemplatePosition {
    const clamped = Math.max(0, Math.min(offset, this.source.length));
    let low = 0;
    let high = this.starts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (present(this.starts[mid]) <= clamped) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }
    return {
      offset: clamped,
      line: low + 1,
      column: clamped - present(this.starts[low]) + 1,
    };
  }

  location(start: number, end: number): AndesTemplateLocation {
    return { start: this.position(start), end: this.position(end) };
  }
}

/** `3:14` for a position. */
export function andesFormatTemplatePosition(
  position: AndesTemplatePosition,
): string {
  return `${position.line}:${position.column}`;
}

/** Thrown by `andesParseTemplate` (unless `tolerant`) with every syntax error it found. */
export class AndesTemplateSyntaxError extends Error {
  readonly issues: readonly AndesTemplateSourceIssue[];
  readonly position: AndesTemplatePosition;

  constructor(issues: readonly AndesTemplateSourceIssue[]) {
    const first = present(issues[0]);
    super(
      issues.length === 1
        ? `${first.message} (${andesFormatTemplatePosition(first.start)})`
        : `${issues.length} template syntax errors; first: ${first.message} (${andesFormatTemplatePosition(first.start)})`,
    );
    this.name = 'AndesTemplateSyntaxError';
    this.issues = issues;
    this.position = first.start;
  }
}

/** Thrown while rendering: a missing variable in `error` mode, an unknown formatter or partial. */
export class AndesTemplateRenderError extends Error {
  readonly code: string;
  readonly position: AndesTemplatePosition | null;
  readonly path: string | null;

  constructor(
    code: string,
    message: string,
    position: AndesTemplatePosition | null,
    path: string | null = null,
  ) {
    super(
      position
        ? `${message} (${andesFormatTemplatePosition(position)})`
        : message,
    );
    this.name = 'AndesTemplateRenderError';
    this.code = code;
    this.position = position;
    this.path = path;
  }
}

/** Thrown when a render goes over `maxIterations`, `maxOutputSize` or `maxDepth`. */
export class AndesTemplateLimitError extends AndesTemplateRenderError {
  readonly limit: 'maxIterations' | 'maxOutputSize' | 'maxDepth';

  constructor(
    limit: 'maxIterations' | 'maxOutputSize' | 'maxDepth',
    value: number,
    position: AndesTemplatePosition | null,
  ) {
    super('limit', `The render went over ${limit} (${value})`, position, null);
    this.name = 'AndesTemplateLimitError';
    this.limit = limit;
  }
}
