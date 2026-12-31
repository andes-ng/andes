import type {
  TemplateIssue,
  TemplateLocation,
  TemplatePosition,
} from './template-ast';
import { present } from './present';

/** Turns offsets into line and column numbers (both from 1) for one source text. */
export class TemplateLineMap {
  private readonly starts: number[] = [0];

  constructor(readonly source: string) {
    for (let i = 0; i < source.length; i++) {
      if (source.charCodeAt(i) === 10) {
        this.starts.push(i + 1);
      }
    }
  }

  position(offset: number): TemplatePosition {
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

  location(start: number, end: number): TemplateLocation {
    return { start: this.position(start), end: this.position(end) };
  }
}

/** `3:14` for a position. */
export function formatTemplatePosition(position: TemplatePosition): string {
  return `${position.line}:${position.column}`;
}

/** Thrown by `parseTemplate` (unless `tolerant`) with every syntax error it found. */
export class TemplateSyntaxError extends Error {
  readonly issues: readonly TemplateIssue[];
  readonly position: TemplatePosition;

  constructor(issues: readonly TemplateIssue[]) {
    const first = present(issues[0]);
    super(
      issues.length === 1
        ? `${first.message} (${formatTemplatePosition(first.start)})`
        : `${issues.length} template syntax errors; first: ${first.message} (${formatTemplatePosition(first.start)})`,
    );
    this.name = 'TemplateSyntaxError';
    this.issues = issues;
    this.position = first.start;
  }
}

/** Thrown while rendering: a missing variable in `error` mode, an unknown formatter or partial. */
export class TemplateRenderError extends Error {
  readonly code: string;
  readonly position: TemplatePosition | null;
  readonly path: string | null;

  constructor(
    code: string,
    message: string,
    position: TemplatePosition | null,
    path: string | null = null,
  ) {
    super(
      position ? `${message} (${formatTemplatePosition(position)})` : message,
    );
    this.name = 'TemplateRenderError';
    this.code = code;
    this.position = position;
    this.path = path;
  }
}

/** Thrown when a render goes over `maxIterations`, `maxOutputSize` or `maxDepth`. */
export class TemplateLimitError extends TemplateRenderError {
  readonly limit: 'maxIterations' | 'maxOutputSize' | 'maxDepth';

  constructor(
    limit: 'maxIterations' | 'maxOutputSize' | 'maxDepth',
    value: number,
    position: TemplatePosition | null,
  ) {
    super('limit', `The render went over ${limit} (${value})`, position, null);
    this.name = 'TemplateLimitError';
    this.limit = limit;
  }
}
