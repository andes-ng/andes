import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesAlert } from '../lib/alert';
import { AndesButton } from '../lib/button';
import { AndesSegmented } from '../lib/segmented';
import { AndesTag } from '../lib/tag';
import {
  andesEscapeHtml,
  andesExtractVariables,
  andesParseTemplate,
  andesRenderDocument,
  andesRenderDocumentWith,
  andesRenderEmailHtml,
  andesRenderNotification,
  andesRenderTemplateDetailed,
  andesSampleDataFromSchema,
  ANDES_TEMPLATE_BUILTIN_FORMATTERS,
  andesTemplateDirection,
  andesTemplateFormatterDefinition,
  andesValidateTemplate,
  andesVariablesToSchema,
  andesWithTemplateContext,
  type AndesBrand,
  type AndesDocumentTemplate,
  type AndesEmailTemplate,
  type AndesNotificationTemplate,
  type AndesTemplateEscapeMode,
  type AndesTemplateSourceIssue,
  type AndesTemplateMissingPolicy,
  type AndesTemplateOutputAdapter,
  type AndesTemplateSchema,
} from '../lib/template-engine';
import { AndesTextarea } from '../lib/textarea';

/*
 * Shared parts of the template engine stories: a preview frame, a live playground, a variables
 * table, an issues list, a formatter catalog, notification and document previews, an escaping
 * table, and the sample templates. The sample templates hold HTML, so they live here and the
 * story files stay free of raw markup. Internal to the stories: excluded from the library build.
 */

const muted =
  'color: var(--andes-color-text-secondary, #59636e); font-size: 0.875rem;';

/** Shows the story description above it, like the other component stories. */
export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<p ngNonBindable style="max-width: 46rem; margin: 0 0 1.25rem; ${muted}">${andesEscapeHtml(description)}</p>${rendered.template}`,
      }
    : rendered;
};

/** A fixed moment, so previews and specs render the same dates every time. */
export const STORY_NOW = '2026-03-14T15:30:00Z';

const LOGO =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="56" viewBox="0 0 240 56"><path d="M8 46 26 14l10 17 7-11 15 26z" fill="#0b6e4f"/><text x="70" y="37" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#1f2328">Andes Coffee</text></svg>',
  );

export const STORY_BRAND: AndesBrand = {
  name: 'Andes Coffee',
  logoUrl: LOGO,
  logoWidth: 180,
  colors: { primary: '#0b6e4f', background: '#f1f5f3' },
  footer: 'You get this email because you have an Andes Coffee account.',
  address: 'Av. Larco 345, Miraflores, Lima, Peru',
  websiteUrl: 'https://andes-coffee.example.com',
  supportEmail: 'help@andes-coffee.example.com',
  social: [
    { label: 'Instagram', url: 'https://instagram.example.com/andescoffee' },
    { label: 'Blog', url: 'https://andes-coffee.example.com/blog' },
  ],
};

export const STORY_SYSTEM = {
  now: STORY_NOW,
  unsubscribeUrl: 'https://andes-coffee.example.com/unsubscribe?u=42',
  preferencesUrl: 'https://andes-coffee.example.com/preferences',
  appName: 'Andes Coffee',
  appUrl: 'https://andes-coffee.example.com',
};

const STORY_IMAGES = { allowDataImages: true };

/* -------------------------------------------------------------------------------------- frame */

/**
 * A sandboxed frame for rendered HTML: no scripts run in it; same origin only so the story can
 * print it.
 */
@Component({
  selector: 'andes-template-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<iframe
    #frame
    sandbox="allow-same-origin allow-modals"
    [title]="label()"
    [style.height.px]="height()"
    style="display: block; width: 100%; border: 1px solid var(--andes-color-border, #d1d9e0); border-radius: 8px; background: #fff"
  ></iframe>`,
})
export class AndesTemplateFrame {
  readonly html = input('');
  readonly height = input(420);
  readonly label = input('Preview');
  private readonly frame =
    viewChild.required<ElementRef<HTMLIFrameElement>>('frame');

  constructor() {
    effect(() => {
      this.frame().nativeElement.srcdoc = this.html();
    });
  }

  /** Opens the browser's print dialog for the frame (print to PDF). */
  print(): void {
    try {
      this.frame().nativeElement.contentWindow?.print();
    } catch {
      // Printing is not available here (a test environment).
    }
  }
}

/* -------------------------------------------------------------------------------- issues list */

@Component({
  selector: 'andes-template-issues',
  imports: [AndesTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (issues().length) {
      <ul
        style="list-style: none; margin: 0; padding: 0; display: grid; gap: 0.5rem"
      >
        @for (issue of issues(); track $index) {
          <li
            style="display: flex; gap: 0.5rem; align-items: baseline; flex-wrap: wrap"
          >
            <andes-tag [color]="color(issue)">{{ issue.severity }}</andes-tag>
            <code style="font-size: 0.8125rem"
              >{{ issue.start.line }}:{{ issue.start.column }}</code
            >
            <span>{{ issue.message }}</span>
            <code style="${muted}">{{ issue.code }}</code>
          </li>
        }
      </ul>
    } @else {
      <andes-tag color="success">No issues</andes-tag>
    }`,
})
export class AndesTemplateIssues {
  readonly issues = input<readonly AndesTemplateSourceIssue[]>([]);

  color(issue: AndesTemplateSourceIssue): string {
    return issue.severity === 'error'
      ? 'error'
      : issue.severity === 'warning'
        ? 'warning'
        : 'info';
  }
}

/* ---------------------------------------------------------------------------- variables table */

const TABLE = 'width: 100%; border-collapse: collapse; font-size: 0.875rem;';
const CELL =
  'padding: 0.375rem 0.5rem; border-bottom: 1px solid var(--andes-color-border, #d1d9e0); text-align: start; vertical-align: top;';

@Component({
  selector: 'andes-template-variables',
  imports: [AndesTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<table style="${TABLE}">
    <thead>
      <tr>
        <th style="${CELL}">Path</th>
        <th style="${CELL}">Type</th>
        <th style="${CELL}">Required</th>
        <th style="${CELL}">Used as</th>
        <th style="${CELL}">Formatters</th>
        <th style="${CELL}">Uses</th>
      </tr>
    </thead>
    <tbody>
      @for (variable of variables(); track variable.path) {
        <tr>
          <td style="${CELL}">
            <code>{{ variable.path }}</code>
          </td>
          <td style="${CELL}">
            <andes-tag>{{ variable.type ?? 'unknown' }}</andes-tag>
          </td>
          <td style="${CELL}">
            @if (variable.required) {
              <andes-tag color="processing">required</andes-tag>
            } @else {
              <andes-tag>optional</andes-tag>
            }
          </td>
          <td style="${CELL}">{{ variable.kinds.join(', ') }}</td>
          <td style="${CELL}">{{ variable.formatters.join(', ') }}</td>
          <td style="${CELL}">{{ variable.occurrences.length }}</td>
        </tr>
      } @empty {
        <tr>
          <td style="${CELL}" colspan="6">No variables.</td>
        </tr>
      }
    </tbody>
  </table>`,
})
export class AndesTemplateVariables {
  readonly source = input('');
  readonly variables = computed(() => andesExtractVariables(this.source()));
}

/* --------------------------------------------------------------------------------- playground */

type PlaygroundView = 'preview' | 'source' | 'text' | 'variables' | 'issues';
type PlaygroundMode = 'html' | 'text' | 'markdown' | 'email';

const pre =
  'margin: 0; padding: 0.75rem; max-height: 26rem; overflow: auto; white-space: pre-wrap; word-break: break-word; font-size: 0.8125rem; background: var(--andes-color-fill-quaternary, #f6f8fa); border-radius: 8px;';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Wraps a rendered fragment in a page for the preview frame. */
export function previewPage(body: string, locale: string): string {
  return `<!DOCTYPE html><html lang="${andesEscapeHtml(locale)}" dir="${andesTemplateDirection(locale)}"><head><meta charset="utf-8"><style>body{margin:16px;font:15px/1.5 -apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1f2328}table{border-collapse:collapse}td,th{padding:4px 8px;border-bottom:1px solid #e5e7eb;text-align:start}</style></head><body>${body}</body></html>`;
}

/**
 * A live editor: the template and its data on the left, the result on the right (preview, the
 * produced source, the text, the variables found, the validation issues).
 */
@Component({
  selector: 'andes-template-playground',
  imports: [
    AndesTextarea,
    AndesSegmented,
    AndesAlert,
    AndesTag,
    AndesTemplateFrame,
    AndesTemplateIssues,
    AndesTemplateVariables,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div
    style="display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); align-items: start"
  >
    <div style="display: grid; gap: 0.75rem">
      <div style="display: grid; gap: 0.25rem">
        <span style="${muted}">Template</span>
        <andes-textarea
          aria-label="Template"
          [rows]="rows()"
          [value]="text()"
          (valueChange)="text.set($event)"
        />
      </div>
      <div style="display: grid; gap: 0.25rem">
        <span style="${muted}">Data (JSON)</span>
        <andes-textarea
          aria-label="Data as JSON"
          [rows]="dataRows()"
          [value]="json()"
          (valueChange)="json.set($event)"
        />
      </div>
      <div
        style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center"
      >
        <andes-segmented
          size="sm"
          aria-label="Locale"
          [options]="locales()"
          [(value)]="locale"
        />
        <andes-segmented
          size="sm"
          aria-label="Missing variables"
          [options]="policies"
          [(value)]="missing"
        />
      </div>
    </div>
    <div style="display: grid; gap: 0.75rem; min-width: 0">
      <div
        style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center"
      >
        <andes-segmented
          size="sm"
          aria-label="Output"
          [options]="views"
          [(value)]="view"
        />
        @if (result().missing.length) {
          <andes-tag color="warning"
            >{{ result().missing.length }} missing</andes-tag
          >
        }
        @if (issueCount()) {
          <andes-tag color="error">{{ issueCount() }} issues</andes-tag>
        }
      </div>
      @if (result().error; as error) {
        <andes-alert
          severity="danger"
          title="The template could not render"
          [description]="error"
        />
      }
      @switch (view()) {
        @case ('preview') {
          <andes-template-frame
            [html]="page()"
            [height]="frameHeight()"
            label="Rendered preview"
          />
        }
        @case ('source') {
          <pre style="${pre}">{{ result().output }}</pre>
        }
        @case ('text') {
          <pre style="${pre}">{{ result().text }}</pre>
        }
        @case ('variables') {
          <andes-template-variables [source]="text()" />
        }
        @case ('issues') {
          <andes-template-issues [issues]="issues()" />
        }
      }
    </div>
  </div>`,
})
export class AndesTemplatePlayground {
  readonly source = input('');
  readonly data = input<unknown>({});
  /** The schema to validate against; without one, the schema the template implies. */
  readonly schema = input<AndesTemplateSchema | null>(null);
  readonly mode = input<PlaygroundMode>('html');
  /** The email subject, in `email` mode. */
  readonly subject = input('');
  readonly initialView = input<PlaygroundView>('preview');
  readonly initialLocale = input('en');
  readonly initialMissing = input<AndesTemplateMissingPolicy>('empty');
  readonly localeOptions = input<readonly string[]>(['en', 'es-PE', 'ar']);
  readonly partials = input<Readonly<Record<string, string>>>({});
  readonly rows = input(10);
  readonly dataRows = input(8);
  readonly frameHeight = input(360);

  readonly text = linkedSignal(() => this.source());
  readonly json = linkedSignal(() => JSON.stringify(this.data(), null, 2));
  readonly locale = linkedSignal(() => this.initialLocale());
  readonly missing = linkedSignal<AndesTemplateMissingPolicy>(() =>
    this.initialMissing(),
  );
  readonly view = linkedSignal<PlaygroundView>(() => this.initialView());

  readonly locales = computed(() => [...this.localeOptions()]);
  readonly policies = [
    { label: 'Empty', value: 'empty' },
    { label: 'Keep', value: 'keep' },
    { label: 'Placeholder', value: 'placeholder' },
    { label: 'Error', value: 'error' },
  ];
  readonly views = [
    { label: 'Preview', value: 'preview' },
    { label: 'Source', value: 'source' },
    { label: 'Text', value: 'text' },
    { label: 'Variables', value: 'variables' },
    { label: 'Issues', value: 'issues' },
  ];

  readonly result = computed(() => {
    let data: unknown;
    try {
      data = JSON.parse(this.json() || '{}');
    } catch (error) {
      return {
        output: '',
        text: '',
        missing: [] as string[],
        warnings: [] as AndesTemplateSourceIssue[],
        error: `The data is not valid JSON: ${errorMessage(error)}`,
      };
    }
    const options = {
      locale: this.locale(),
      missing: this.missing(),
      partials: this.partials(),
      now: STORY_NOW,
      timeZone: 'America/Lima',
      currency: 'PEN',
      brand: STORY_BRAND,
      system: STORY_SYSTEM,
      imagePolicy: STORY_IMAGES,
    };
    try {
      // Parsed leniently: a tag with a syntax error is shown as text and the rest still renders.
      const ast = andesParseTemplate(this.text(), { tolerant: true });
      if (this.mode() === 'email') {
        const email = andesRenderEmailHtml(
          { subject: this.subject(), body: ast },
          data,
          options,
        );
        return {
          output: email.html,
          text: `Subject: ${email.subject}\n\n${email.text}`,
          missing: email.missing,
          warnings: email.warnings,
          error: '',
        };
      }
      const escape: AndesTemplateEscapeMode =
        this.mode() === 'html'
          ? 'html'
          : this.mode() === 'markdown'
            ? 'markdown'
            : 'text';
      const rendered = andesRenderTemplateDetailed(
        ast,
        andesWithTemplateContext(data, {
          brand: STORY_BRAND,
          system: { ...STORY_SYSTEM, locale: this.locale() },
        }),
        {
          ...options,
          escape,
        },
      );
      return { ...rendered, text: rendered.output, error: '' };
    } catch (error) {
      return {
        output: '',
        text: '',
        missing: [] as string[],
        warnings: [] as AndesTemplateSourceIssue[],
        error: errorMessage(error),
      };
    }
  });

  readonly page = computed(() => {
    const { output } = this.result();
    if (this.mode() === 'email') {
      return output;
    }
    return previewPage(
      this.mode() === 'html'
        ? output
        : `<pre style="white-space: pre-wrap; font: inherit">${andesEscapeHtml(output)}</pre>`,
      this.locale(),
    );
  });

  readonly issues = computed(() => {
    const schema =
      this.schema() ??
      andesVariablesToSchema(andesExtractVariables(this.text()));
    return [
      ...andesValidateTemplate(this.text(), schema, {
        partials: Object.keys(this.partials()),
        reportUnused: this.schema() !== null,
      }),
      ...this.result().warnings,
    ];
  });

  readonly issueCount = computed(
    () => this.issues().filter((issue) => issue.severity !== 'info').length,
  );
}

/* --------------------------------------------------------------------------- formatter catalog */

const CATALOG_DATA: Record<string, unknown> = {
  name: 'ana maría torres',
  title: 'Cold brew & pastries',
  long: 'A long description that goes on well past the room a preview line has',
  price: 1234.5,
  ratio: 0.256,
  views: 1_520_000,
  date: '2026-03-14T15:30:00Z',
  soon: '2026-03-17T09:00:00Z',
  tags: ['coffee', 'tea', 'cocoa'],
  count: 3,
  paid: true,
  note: 'line one\nline two',
  query: 'café & té',
  link: 'https://andes-coffee.example.com/menu',
  html: '<p>Hello <b>there</b></p>',
  obj: { a: 1 },
};

const CATALOG_EXAMPLES: Record<string, string> = {
  upper: '{{ name | upper }}',
  lower: '{{ title | lower }}',
  capitalize: '{{ name | capitalize }}',
  titleCase: '{{ name | titleCase }}',
  trim: "{{ '  padded  ' | trim }}",
  truncate: '{{ long | truncate:24 }}',
  replace: "{{ title | replace:'&':'and' }}",
  prefix: "{{ name | prefix:'Dear ' }}",
  suffix: "{{ price | number | suffix:' points' }}",
  default: "{{ nickname | default:'friend' }}",
  number: '{{ price | number:2 }}',
  currency: "{{ price | currency:'PEN' }}",
  percent: '{{ ratio | percent:1 }}',
  round: '{{ price | round }}',
  date: "{{ date | date:'long' }}",
  time: '{{ date | time }}',
  datetime: "{{ date | datetime:'medium':'short' }}",
  relativeTime: '{{ soon | relativeTime }}',
  list: '{{ tags | list }}',
  join: "{{ tags | join:' · ' }}",
  first: '{{ tags | first }}',
  last: '{{ tags | last }}',
  length: '{{ tags | length }}',
  plural: "{{ count | plural:'# bag':'# bags' }}",
  pluralize: "{{ count | pluralize:'bag' }}",
  yesno: "{{ paid | yesno:'Paid':'Pending' }}",
  json: '{{ obj | json }}',
  escape: '{{ html | escape }}',
  url: '{{ query | url }}',
  safeUrl: '{{ link | safeUrl }}',
  nl2br: '{{ note | nl2br }}',
  stripTags: '{{ html | stripTags }}',
};

/** Every built-in formatter with its description, an example and its output in three locales. */
@Component({
  selector: 'andes-template-formatter-catalog',
  imports: [AndesTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<table style="${TABLE}">
    <thead>
      <tr>
        <th style="${CELL}">Formatter</th>
        <th style="${CELL}">What it does</th>
        <th style="${CELL}">Example</th>
        @for (locale of locales; track locale) {
          <th style="${CELL}">{{ locale }}</th>
        }
      </tr>
    </thead>
    <tbody>
      @for (row of rows; track row.name) {
        <tr>
          <td style="${CELL}">
            <andes-tag>{{ row.name }}</andes-tag>
          </td>
          <td style="${CELL}">{{ row.description }}</td>
          <td style="${CELL}">
            <code>{{ row.example }}</code>
          </td>
          @for (out of row.outputs; track $index) {
            <td style="${CELL}">
              <code>{{ out }}</code>
            </td>
          }
        </tr>
      }
    </tbody>
  </table>`,
})
export class AndesTemplateFormatterCatalog {
  readonly locales = ['en-US', 'es-PE', 'ar-EG'];
  readonly rows = Object.entries(ANDES_TEMPLATE_BUILTIN_FORMATTERS).map(
    ([name, formatter]) => {
      const example = CATALOG_EXAMPLES[name] ?? `{{ name | ${name} }}`;
      return {
        name,
        description:
          andesTemplateFormatterDefinition(formatter).description ?? '',
        example,
        outputs: this.locales.map((locale) => {
          try {
            return andesRenderTemplateDetailed(example, CATALOG_DATA, {
              locale,
              now: STORY_NOW,
              timeZone: 'America/Lima',
              escape: 'none',
            }).output;
          } catch (error) {
            return errorMessage(error);
          }
        }),
      };
    },
  );
}

/* ---------------------------------------------------------------------- notification preview */

type Channel = 'email' | 'text' | 'push' | 'inApp';

/** One notification on every channel it defines. */
@Component({
  selector: 'andes-template-notification-preview',
  imports: [AndesSegmented, AndesTag, AndesTemplateFrame, AndesTemplateIssues],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; max-width: 52rem">
    <div
      style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center"
    >
      <andes-segmented
        size="sm"
        aria-label="Channel"
        [options]="channels()"
        [(value)]="channel"
      />
      <andes-segmented
        size="sm"
        aria-label="Locale"
        [options]="locales"
        [(value)]="locale"
      />
    </div>
    @switch (channel()) {
      @case ('email') {
        <div style="${muted}">
          Subject: <strong>{{ result().subject }}</strong>
        </div>
        <andes-template-frame
          [html]="result().html"
          [height]="560"
          label="Email preview"
        />
      }
      @case ('text') {
        <pre style="${pre}">{{ result().text }}</pre>
      }
      @case ('push') {
        @if (result().push; as push) {
          <div
            style="max-width: 22rem; padding: 0.75rem 1rem; border-radius: 16px; background: var(--andes-color-fill-tertiary, #eef1f4); display: grid; gap: 0.25rem"
          >
            <div
              style="display: flex; justify-content: space-between; ${muted}"
            >
              <span>{{ brandName }}</span><span>now</span>
            </div>
            <strong>{{ push.title }}</strong>
            <span>{{ push.body }}</span>
            @if (push.url) {
              <code style="${muted}">{{ push.url }}</code>
            }
          </div>
        }
      }
      @case ('inApp') {
        @if (result().inApp; as inApp) {
          <div
            style="max-width: 26rem; padding: 1rem; border: 1px solid var(--andes-color-border, #d1d9e0); border-radius: 12px; display: grid; gap: 0.5rem"
          >
            <strong>{{ inApp.title }}</strong>
            <span>{{ inApp.text }}</span>
            @if (inApp.actionLabel) {
              <andes-tag color="processing"
                >{{ inApp.actionLabel }} → {{ inApp.actionUrl }}</andes-tag
              >
            }
          </div>
        }
      }
    }
    @if (result().missing.length || result().warnings.length) {
      <andes-template-issues [issues]="problems()" />
    }
  </div>`,
})
export class AndesTemplateNotificationPreview {
  readonly template = input.required<AndesNotificationTemplate>();
  readonly data = input<unknown>({});
  readonly initialChannel = input<Channel>('email');
  readonly locales = ['en', 'es', 'ar'];
  readonly brandName = STORY_BRAND.name;
  readonly channel = linkedSignal<Channel>(() => this.initialChannel());
  readonly locale = signal('en');

  readonly channels = computed(() => {
    const template = this.template();
    return [
      template.email ? { label: 'Email', value: 'email' } : null,
      template.text !== undefined || template.email
        ? { label: 'Text', value: 'text' }
        : null,
      template.push ? { label: 'Push', value: 'push' } : null,
      template.inApp ? { label: 'In-app', value: 'inApp' } : null,
    ].filter(
      (option): option is { label: string; value: string } => option !== null,
    );
  });

  readonly result = computed(() =>
    andesRenderNotification(this.template(), this.data(), {
      brand: STORY_BRAND,
      system: STORY_SYSTEM,
      locale: this.locale(),
      now: STORY_NOW,
      timeZone: 'America/Lima',
      currency: 'PEN',
      imagePolicy: STORY_IMAGES,
    }),
  );

  readonly problems = computed((): AndesTemplateSourceIssue[] => {
    const zero = { offset: 0, line: 1, column: 1 };
    return [
      ...this.result().missing.map((path) => ({
        severity: 'warning' as const,
        code: 'missing-variable',
        message: `The data has no "${path}"`,
        start: zero,
        end: zero,
        path,
      })),
      ...this.result().warnings,
    ];
  });
}

/* -------------------------------------------------------------------------- document preview */

/** A tiny output adapter: the print-ready document as a downloadable `.html` file. */
export const HTML_FILE_ADAPTER: AndesTemplateOutputAdapter<{
  fileName: string;
  blob: Blob;
}> = {
  id: 'html-file',
  mediaType: 'text/html',
  extension: 'html',
  convert: (document) => ({
    fileName: `${(document.title || 'document').split(' ').join('-').toLowerCase()}.html`,
    blob: new Blob([document.html], { type: 'text/html' }),
  }),
};

/** A document rendered for print, with buttons to print it (to PDF) or download it. */
@Component({
  selector: 'andes-template-document-preview',
  imports: [AndesButton, AndesSegmented, AndesTemplateFrame, AndesTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem; max-width: 60rem">
    <div
      style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center"
    >
      <andes-segmented
        size="sm"
        aria-label="Locale"
        [options]="locales"
        [(value)]="locale"
      />
      <andes-button variant="primary" (click)="frame.print()"
        >Print or save as PDF</andes-button
      >
      <andes-button variant="outline" (click)="download()"
        >Download through the HTML adapter</andes-button
      >
      @if (downloaded()) {
        <andes-tag color="success">{{ downloaded() }}</andes-tag>
      }
    </div>
    <andes-template-frame
      #frame
      [html]="html()"
      [height]="height()"
      label="Document preview"
    />
  </div>`,
})
export class AndesTemplateDocumentPreview {
  readonly template = input.required<AndesDocumentTemplate>();
  readonly data = input<unknown>({});
  readonly height = input(720);
  readonly initialLocale = input('en');
  readonly locales = ['en', 'es-PE', 'ar'];
  readonly locale = linkedSignal(() => this.initialLocale());
  readonly downloaded = signal('');

  private readonly options = computed(() => ({
    brand: STORY_BRAND,
    system: STORY_SYSTEM,
    locale: this.locale(),
    now: STORY_NOW,
    timeZone: 'America/Lima',
    currency: 'PEN',
  }));

  readonly html = computed(
    () =>
      andesRenderDocument(this.template(), this.data(), this.options()).html,
  );

  async download(): Promise<void> {
    const { output } = await andesRenderDocumentWith(
      HTML_FILE_ADAPTER,
      this.template(),
      this.data(),
      this.options(),
    );
    this.downloaded.set(`${output.fileName} (${output.blob.size} bytes)`);
    if (
      typeof URL.createObjectURL !== 'function' ||
      typeof document === 'undefined'
    ) {
      return;
    }
    const url = URL.createObjectURL(output.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = output.fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/* ---------------------------------------------------------------------------- escaping table */

export const XSS_PAYLOADS: readonly string[] = [
  '<script>alert(1)</script>',
  '"><svg onload=alert(1)>',
  "' onmouseover='alert(1)",
  'javascript:alert(1)',
  'java\tscript:alert(1)',
  'red; background: url(https://evil.example/x)',
  'data:text/html;base64,PHNjcmlwdD4=',
];

const CONTEXTS: readonly { label: string; source: string }[] = [
  { label: 'Text', source: '<p>{{ v }}</p>' },
  { label: 'Attribute', source: '<span title="{{ v }}">x</span>' },
  { label: 'Unquoted attribute', source: '<span class={{ v }}>x</span>' },
  { label: 'Link', source: '<a href="{{ v }}">x</a>' },
  { label: 'Image', source: '<img src="{{ v }}" alt="">' },
  { label: 'Style', source: '<p style="color: {{ v }}">x</p>' },
  {
    label: 'Event handler',
    source: '<span onclick="go(\'{{ v }}\')">x</span>',
  },
  { label: 'Plain text mode', source: '{{ v }}' },
];

/** Each payload in each context, and what the render wrote. */
@Component({
  selector: 'andes-template-escaping-table',
  imports: [AndesSegmented, AndesTag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div style="display: grid; gap: 0.75rem">
    <andes-segmented
      size="sm"
      aria-label="Payload"
      [options]="payloadOptions"
      [(value)]="payload"
    />
    <div style="${muted}">
      Value: <code>{{ payloads[payload()] }}</code>
    </div>
    <table style="${TABLE}">
      <thead>
        <tr>
          <th style="${CELL}">Context</th>
          <th style="${CELL}">Template</th>
          <th style="${CELL}">Output</th>
          <th style="${CELL}">Note</th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.label) {
          <tr>
            <td style="${CELL}">{{ row.label }}</td>
            <td style="${CELL}">
              <code>{{ row.source }}</code>
            </td>
            <td style="${CELL}">
              <code>{{ row.output }}</code>
            </td>
            <td style="${CELL}">
              @if (row.note) {
                <andes-tag color="warning">{{ row.note }}</andes-tag>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>`,
})
export class AndesTemplateEscapingTable {
  readonly payloads = XSS_PAYLOADS;
  readonly payloadOptions = XSS_PAYLOADS.map((_, index) => ({
    label: `Payload ${index + 1}`,
    value: index,
  }));
  readonly payload = signal(0);
  readonly rows = computed(() =>
    CONTEXTS.map(({ label, source }) => {
      const result = andesRenderTemplateDetailed(
        source,
        { v: this.payloads[this.payload()] },
        { escape: label === 'Plain text mode' ? 'text' : 'html' },
      );
      return {
        label,
        source,
        output: result.output,
        note: result.warnings.map((w) => w.code).join(', '),
      };
    }),
  );
}

/* ------------------------------------------------------------------------- sample templates */

export const WELCOME_SCHEMA: AndesTemplateSchema = {
  user: {
    type: 'object',
    required: true,
    label: 'Customer',
    properties: {
      firstName: { type: 'text', label: 'First name', example: 'Ana' },
      plan: { type: 'text', example: 'Barista' },
      trialEndsAt: { type: 'date', example: '2026-04-13T00:00:00Z' },
    },
  },
  perks: {
    type: 'list',
    items: { type: 'text' },
    example: ['Free shipping', '10% off beans', 'Early access to new roasts'],
  },
  dashboardUrl: {
    type: 'url',
    example: 'https://andes-coffee.example.com/account',
  },
};

export const WELCOME_EMAIL: AndesEmailTemplate = {
  subject: 'Welcome to {{ brand.name }}, {{ user.firstName }}!',
  preheader: 'Your {{ user.plan }} plan is ready',
  body: `<h1>Welcome, {{ user.firstName | capitalize }}!</h1>
<p>Your <strong>{{ user.plan }}</strong> plan is active. Your trial ends {{ user.trialEndsAt | relativeTime }} ({{ user.trialEndsAt | date:'long' }}).</p>
{{#if perks}}
<p>What you get:</p>
<ul>
{{#each perks as perk}}
  <li>{{ perk }}</li>
{{/each}}
</ul>
{{/if}}
<p><a class="button" href="{{ dashboardUrl }}">Open your account</a></p>
<p class="muted">Questions? Write to <a href="mailto:{{ brand.supportEmail }}">{{ brand.supportEmail }}</a>.</p>`,
};

export const WELCOME_DATA = andesSampleDataFromSchema(WELCOME_SCHEMA, {
  includeReserved: false,
});

export const PASSWORD_RESET: AndesNotificationTemplate = {
  email: {
    subject: 'Reset your {{ brand.name }} password',
    preheader: 'The link works for {{ expiresInMinutes }} minutes',
    body: `<h1>Reset your password</h1>
<p>Hi {{ user.firstName ?? 'there' }}, someone asked to reset the password of {{ user.email }}.</p>
<p><a class="button" href="{{ resetUrl }}">Choose a new password</a></p>
<p class="muted">The link works for {{ expiresInMinutes | pluralize:'minute' }}. Requested from {{ request.city }} on {{ request.at | datetime:'medium':'short' }}. If it was not you, ignore this email.</p>`,
  },
  push: {
    title: 'Password reset requested',
    body: 'Tap to choose a new password for {{ user.email }}.',
    url: '{{ resetUrl }}',
  },
  inApp: {
    title: 'Security',
    body: '<strong>Password reset</strong> requested from {{ request.city }} {{ request.at | relativeTime }}.',
    actionLabel: 'Review',
    actionUrl: '{{ securityUrl }}',
  },
  text: 'Your {{ brand.name }} reset code is {{ code }}. It expires in {{ expiresInMinutes }} minutes.',
};

export const PASSWORD_RESET_DATA = {
  user: { firstName: 'Luis', email: 'luis.quispe@example.com' },
  resetUrl: 'https://andes-coffee.example.com/reset?token=8f2c',
  securityUrl: 'https://andes-coffee.example.com/account/security',
  expiresInMinutes: 30,
  code: '482 913',
  request: { city: 'Arequipa', at: '2026-03-14T15:05:00Z' },
};

export const INVOICE_DATA = {
  customer: {
    name: 'María Rojas',
    email: 'maria.rojas@example.com',
    company: 'Café Misti S.A.C.',
    taxId: '20601234567',
  },
  invoice: {
    number: 'F001-000482',
    issuedAt: '2026-03-14',
    dueAt: '2026-04-13',
    currency: 'PEN',
    lines: [
      { description: 'Geisha beans, 1 kg', qty: 2, price: 189.9 },
      { description: 'Cold brew kit', qty: 1, price: 249 },
      { description: 'Ceramic dripper', qty: 3, price: 59.5 },
      { description: 'Barista workshop seat', qty: 2, price: 120 },
    ],
    subtotal: 1047.3,
    tax: 188.51,
    total: 1235.81,
    paid: false,
    notes: 'Thank you for your order.\nPlease pay by bank transfer.',
  },
  payUrl: 'https://andes-coffee.example.com/pay/F001-000482',
};

export const INVOICE_NOTIFICATION: AndesNotificationTemplate = {
  email: {
    subject:
      'Invoice {{ invoice.number }} — {{ invoice.total | currency:invoice.currency }}',
    preheader: 'Due {{ invoice.dueAt | date:"long" }}',
    body: `<h1>Invoice {{ invoice.number }}</h1>
<p>Hello {{ customer.name }}, here is your invoice{{ customer.company | prefix:' for ' }}.</p>
<table class="data" role="presentation">
<tr><th>Item</th><th>Qty</th><th>Price</th></tr>
{{#each invoice.lines as line}}
<tr><td class="cell">{{ line.description }}</td><td class="cell">{{ line.qty }}</td><td class="cell">{{ line.price | currency:invoice.currency }}</td></tr>
{{/each}}
<tr><td class="cell" colspan="2"><strong>Total</strong></td><td class="cell"><strong>{{ invoice.total | currency:invoice.currency }}</strong></td></tr>
</table>
<p></p>
{{#unless invoice.paid}}<p><a class="button" href="{{ payUrl }}">Pay {{ invoice.total | currency:invoice.currency }}</a></p>{{/unless}}
<p class="muted">Due {{ invoice.dueAt | date:'long' }}.</p>`,
  },
  push: {
    title: 'Invoice {{ invoice.number }}',
    body: '{{ invoice.total | currency:invoice.currency }} due {{ invoice.dueAt | date:"medium" }}',
    url: '{{ payUrl }}',
  },
};

export const ORDER_SHIPPED: AndesNotificationTemplate = {
  push: {
    title: '{{ order.itemCount | plural:"# item":"# items" }} on the way',
    body: '{{ courier }} delivers order {{ order.id }} {{ order.eta | relativeTime }}. Track: {{ order.trackingCode }}',
    url: '{{ trackUrl }}',
  },
  inApp: {
    title: 'Order {{ order.id }} shipped',
    body: '{{ order.items | list }} — arriving {{ order.eta | date:"full" }}',
    actionLabel: 'Track',
    actionUrl: '{{ trackUrl }}',
  },
  text: '{{ brand.name }}: order {{ order.id }} ships today with {{ courier }}. Track {{ trackUrl }}',
};

export const ORDER_SHIPPED_DATA = {
  order: {
    id: 'A-1042',
    itemCount: 3,
    items: ['Geisha beans', 'Cold brew kit', 'Mug'],
    eta: '2026-03-16T18:00:00Z',
    trackingCode: 'PE48201',
  },
  courier: 'Olva',
  trackUrl: 'https://andes-coffee.example.com/orders/A-1042',
};

export const INVOICE_DOCUMENT: AndesDocumentTemplate = {
  title: 'Invoice {{ invoice.number }}',
  header: `<table role="presentation"><tr>
<td style="padding: 0"><img src="{{ brand.logoUrl }}" alt="{{ brand.name }}" width="160"></td>
<td style="padding: 0; text-align: end" class="muted">Invoice <strong>{{ invoice.number }}</strong><br>{{ invoice.issuedAt | date:'long' }}</td>
</tr></table>`,
  footer: '{{ brand.name }} · {{ brand.address }} · {{ brand.supportEmail }}',
  pageNumbers: 'Page {page} of {pages}',
  page: { size: 'A4', margin: '16mm 14mm' },
  body: `<h1>Invoice</h1>
<table role="presentation" style="margin-bottom: 8mm"><tr>
<td style="padding: 0"><strong>Billed to</strong><br>{{ customer.name }}<br>{{ customer.company }}<br>Tax id {{ customer.taxId }}</td>
<td style="padding: 0; text-align: end"><strong>Due</strong><br>{{ invoice.dueAt | date:'long' }}<br>{{ invoice.paid | yesno:'Paid':'Pending' }}</td>
</tr></table>
<table class="data">
<thead><tr><th>#</th><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th></tr></thead>
<tbody>
{{#each rows as line}}
<tr><td>{{ @number }}</td><td>{{ line.description }}</td><td class="num">{{ line.qty }}</td><td class="num">{{ line.price | currency:invoice.currency }}</td><td class="num">{{ line.amount | currency:invoice.currency }}</td></tr>
{{/each}}
</tbody>
</table>
<table role="presentation" style="width: 50%; margin-inline-start: auto; margin-top: 6mm" class="keep-together">
<tr><td>Subtotal</td><td class="num">{{ invoice.subtotal | currency:invoice.currency }}</td></tr>
<tr><td>Tax (18%)</td><td class="num">{{ invoice.tax | currency:invoice.currency }}</td></tr>
<tr><td><strong>Total</strong></td><td class="num"><strong>{{ invoice.total | currency:invoice.currency }}</strong></td></tr>
</table>
<p class="muted">{{ invoice.notes | nl2br }}</p>
<div class="page-break"></div>
<h2>Terms</h2>
<p>Payment is due {{ invoice.dueAt | relativeTime }}. Late payments carry a 2% monthly fee. Goods stay the property of {{ brand.name }} until paid in full.</p>`,
};

/** The invoice with enough lines to fill more than one page, so the header row repeats. */
export const INVOICE_DOCUMENT_DATA = {
  ...INVOICE_DATA,
  rows: Array.from({ length: 36 }, () => INVOICE_DATA.invoice.lines)
    .flat()
    .slice(0, 36)
    .map((line) => ({
      ...line,
      amount: Math.round(line.qty * line.price * 100) / 100,
    })),
};

export const LETTER_DOCUMENT: AndesDocumentTemplate = {
  title: 'Service agreement {{ contract.id }}',
  footer: '{{ contract.id }} · {{ brand.name }}',
  pageNumbers: '{page} / {pages}',
  page: { size: 'letter', margin: '1in' },
  body: `<p style="text-align: end">{{ system.city ?? brand.address }}, {{ contract.signedAt | date:'long' }}</p>
<h1>Service agreement</h1>
<p>Between <strong>{{ brand.name }}</strong> and <strong>{{ client.name }}</strong>{{ client.company | prefix:', representing ' }}.</p>
{{#each contract.clauses as clause}}
<h2>{{ @number }}. {{ clause.title }}</h2>
<p>{{ clause.text }}</p>
{{/each}}
<div class="keep-together" style="margin-top: 16mm; display: flex; justify-content: space-between">
<div>______________________<br>{{ brand.name }}</div>
<div>______________________<br>{{ client.name }}</div>
</div>`,
};

export const LETTER_DATA = {
  client: { name: 'Jorge Huamán', company: 'Hotel Sol de Cusco' },
  contract: {
    id: 'SA-2026-017',
    signedAt: '2026-03-14',
    clauses: [
      {
        title: 'Supply',
        text: 'Monthly delivery of 40 kg of roasted coffee, split into two shipments.',
      },
      {
        title: 'Price',
        text: 'The price is fixed for twelve months and reviewed with thirty days of notice.',
      },
      {
        title: 'Equipment',
        text: 'One espresso machine on loan, serviced every quarter at no cost.',
      },
      {
        title: 'Term',
        text: 'Twelve months from the signing date, renewed unless either party ends it in writing.',
      },
    ],
  },
};

/* ---------------------------------------------------------------------------- syntax samples */

export const SYNTAX_SAMPLES = {
  variables: {
    source: `Hello {{ user.firstName }} {{ user.lastName }}!
First order: {{ orders[0].id }} · last order: {{ orders[-1].id }} · {{ orders.length }} orders
City: {{ user.address?.city ?? 'not set' }} · Nickname: {{ user.nickname | default:'none' }}
In a field with a space: {{ user['favorite drink'] }}
Literal braces: \\{{ not a tag }}`,
    data: {
      user: {
        firstName: 'Ana',
        lastName: 'Torres',
        'favorite drink': 'Flat white',
        address: { city: 'Lima' },
      },
      orders: [{ id: 'A-1' }, { id: 'A-2' }, { id: 'A-3' }],
    },
  },
  conditionals: {
    source: `{{#if order.total >= 200 and not customer.blocked}}
You get free shipping.
{{else if order.total >= 100}}
Add {{ 200 | currency:'PEN' }} or more for free shipping.
{{else}}
Shipping costs {{ shipping | currency:'PEN' }}.
{{/if}}
{{#unless customer.verified}}
Please verify your email.
{{/unless}}
{{#if customer.tier == 'gold' or customer.orders > 10}}
Thanks for being a regular!
{{/if}}`,
    data: {
      order: { total: 150 },
      shipping: 12,
      customer: { blocked: false, verified: false, tier: 'gold', orders: 4 },
    },
  },
  loops: {
    source: `{{#each order.items as item, i}}
{{ @number }}. {{ item.name }} x{{ item.qty }}{{#if @first}} (first){{/if}}{{#if @last}} (last){{/if}}
{{else}}
Your cart is empty.
{{/each}}
{{#each order.totals as amount, label}}
{{ label }}: {{ amount | currency:'PEN' }}
{{/each}}
{{#with order.address as a}}
Ship to {{ a.street }}, {{ a.city }}
{{else}}
No address yet.
{{/with}}`,
    data: {
      order: {
        items: [
          { name: 'Geisha beans', qty: 2 },
          { name: 'Cold brew kit', qty: 1 },
          { name: 'Mug', qty: 4 },
        ],
        totals: { subtotal: 610, shipping: 0, total: 610 },
        address: { street: 'Av. Sol 120', city: 'Cusco' },
      },
    },
  },
  partials: {
    source: `{{> greeting customer}}
{{#each products as p}}
{{> product p}}
{{/each}}
{{> signature}}`,
    partials: {
      greeting: 'Hi {{ name }},',
      product:
        '- {{ name }}: {{ price | currency:"PEN" }}{{#if sale}} (sale!){{/if}}',
      signature: '-- The {{ brand.name }} team',
    },
    data: {
      customer: { name: 'Ana' },
      products: [
        { name: 'Geisha beans', price: 189.9, sale: true },
        { name: 'Mug', price: 35 },
      ],
    },
  },
  whitespace: {
    source: `Tags alone on a line leave no blank line:
{{#each tags as tag}}
  - {{ tag }}
{{/each}}
Tildes trim around a tag: [  {{~ word ~}}  ]
{{! a comment is never rendered }}
{{!-- a long comment can contain }} --}}
Done.`,
    data: { tags: ['light', 'medium', 'dark'], word: 'tight' },
  },
  missing: {
    source: `Dear {{ customer.firstName }} {{ customer.lastName }},
your order {{ order.id }} ships {{ order.shipDate | date:'long' }}.
Optional: {{ customer.nickname ?? 'friend' }} · {{ customer.company?.name }}`,
    data: { customer: { firstName: 'Luis' }, order: { id: 'A-77' } },
  },
};

export const PLAYGROUND_SOURCE = `<h2>Hi {{ customer.firstName | capitalize }} 👋</h2>
<p>Your order <strong>{{ order.id }}</strong> of {{ order.items | length | pluralize:'item' }} totals
<strong>{{ order.total | currency }}</strong> and arrives {{ order.eta | relativeTime }}.</p>
<ul>
{{#each order.items as item}}
  <li>{{ item.name }} — {{ item.qty }} × {{ item.price | currency }}</li>
{{/each}}
</ul>
{{#if order.total > 500}}<p>🎁 A free gift is in your box.</p>{{/if}}
<p><a href="{{ order.trackUrl }}">Track your order</a> · © {{ system.year }} {{ brand.name }}</p>`;

export const PLAYGROUND_DATA = {
  customer: { firstName: 'ana' },
  order: {
    id: 'A-1042',
    total: 612.4,
    eta: '2026-03-16T18:00:00Z',
    trackUrl: 'https://andes-coffee.example.com/orders/A-1042',
    items: [
      { name: 'Geisha beans', qty: 2, price: 189.9 },
      { name: 'Cold brew kit', qty: 1, price: 232.6 },
    ],
  },
};

export const PLAYGROUND_SCHEMA: AndesTemplateSchema = {
  customer: {
    type: 'object',
    required: true,
    properties: { firstName: { type: 'text' } },
  },
  order: {
    type: 'object',
    required: true,
    properties: {
      id: { type: 'text' },
      total: { type: 'number' },
      eta: { type: 'date' },
      trackUrl: { type: 'url' },
      items: {
        type: 'list',
        items: {
          type: 'object',
          properties: {
            name: { type: 'text' },
            qty: { type: 'number' },
            price: { type: 'number' },
          },
        },
      },
    },
  },
};

export const VALIDATION_SOURCE = `<p>Hi {{ custmer.firstName }}, your total is {{ order.total | curency }}.</p>
<p>Due {{ order.id | date }} · {{ order.items }} · {{ order.total | truncate }}</p>
{{#each order.id as x}}{{ x }}{{/each}}
{{#if false}}never{{/if}}
{{#if order.paid}}paid{{else if order.paid}}again{{/if}}
{{{ order.note }}}
{{> footr}}`;

export const LOCALIZATION_SOURCE = `<p>{{ greeting }}, {{ customer.name }}</p>
<p>{{ order.total | currency:order.currency }} · {{ order.weight | number:2 }} kg · {{ order.discount | percent }}</p>
<p>{{ order.placedAt | datetime:'full':'short' }} · {{ order.eta | relativeTime }}</p>
<p>{{ order.items | list }} · {{ order.items | length | plural:'# item':'# items' }}</p>`;

export const LOCALIZATION_DATA: Record<string, unknown> = {
  greeting: 'Hello',
  customer: { name: 'Ana' },
  order: {
    total: 1234.5,
    currency: 'PEN',
    weight: 2.5,
    discount: 0.15,
    placedAt: '2026-03-14T15:30:00Z',
    eta: '2026-03-17T15:30:00Z',
    items: ['Geisha', 'Bourbon', 'Typica'],
  },
};

export const SECURITY_SOURCE = `<div class="card" title="{{ customer.name }}">
  <h3>{{ customer.name }}</h3>
  <p style="color: {{ customer.color }}">{{ customer.bio }}</p>
  <a href="{{ customer.website }}">Website</a>
  <img src="{{ customer.avatar }}" alt="{{ customer.name }}">
  <a href="https://andes-coffee.example.com/search?q={{ customer.name }}">Search</a>
</div>`;

export const SECURITY_DATA = {
  customer: {
    name: '"><script>alert("name")</script>',
    bio: '<img src=x onerror=alert(1)> I like <b>coffee</b>',
    color: 'red; position: fixed; inset: 0',
    website: 'javascript:alert(document.cookie)',
    avatar: 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
  },
};

/* ------------------------------------------------------------------------------- story helpers */

/** The parameters of a story with a one-sentence description. */
export function about(story: string) {
  return { docs: { description: { story } } };
}

/** Makes every part above available to the story templates. */
export const withTemplateKit: Decorator = moduleMetadata({
  imports: [
    AndesTemplateFrame,
    AndesTemplateIssues,
    AndesTemplateVariables,
    AndesTemplatePlayground,
    AndesTemplateFormatterCatalog,
    AndesTemplateNotificationPreview,
    AndesTemplateDocumentPreview,
    AndesTemplateEscapingTable,
  ],
});
