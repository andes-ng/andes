import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  TemplateRef,
} from '@angular/core';

import { AndesAvatar, AndesAvatarFallback } from '../avatar';
import type {
  AndesChannelMessage,
  AndesChannelPreview,
  AndesChannelProfile,
} from './rich-text-channel';
import { andesMarkupRead, type AndesMarkupRun } from './rich-text-channel-text';
import type { AndesRichTextLabels } from './rich-text-editor-types';
import { andesRichTextFromHtml } from './rich-text-html';
import { blockText } from './rich-text-model';

/**
 * An application's own drawing of a preview frame, chosen by the `frame` of a channel preview:
 * `<ng-template andesRichTextChannelFrame="ticker" let-message>`.
 */
@Directive({ selector: 'ng-template[andesRichTextChannelFrame]' })
export class AndesRichTextChannelFrame {
  readonly frame = input.required<string>({
    alias: 'andesRichTextChannelFrame',
  });
  readonly template =
    inject<TemplateRef<{ $implicit: AndesChannelMessage }>>(TemplateRef);
}

interface Line {
  readonly kind: 'text' | 'quote' | 'bullet' | 'code';
  readonly runs: readonly AndesMarkupRun[];
}

/** The message as the lines a recipient sees. */
function lines(body: string, profile: AndesChannelProfile): Line[] {
  const output = profile.output;
  const plain = (text: string): Line => ({
    kind: 'text',
    runs: text ? [{ text, marks: [] }] : [],
  });
  if (output === 'html') {
    return andesRichTextFromHtml(body).map((block) => ({
      kind: 'text',
      runs: block.runs.map((run) => ({
        text: run.atom ? blockText({ ...block, runs: [run] }) : run.text,
        marks: run.marks,
      })),
    }));
  }
  if (output === 'text') return body.split('\n').map(plain);
  const [open, close] = output.codeBlock ?? [];
  let code = false;
  const out: Line[] = [];
  for (const line of body.split('\n')) {
    if (open && line === (code ? close : open)) {
      code = !code;
      continue;
    }
    const prefix = code
      ? undefined
      : (
          [
            ['quote', output.quote],
            ['bullet', output.bullet],
          ] as const
        ).find(([, mark]) => mark && line.startsWith(mark));
    if (code) out.push({ kind: 'code', runs: plain(line).runs });
    else {
      out.push({
        kind: prefix?.[0] ?? 'text',
        runs: andesMarkupRead(line.slice(prefix?.[1]?.length ?? 0), output),
      });
    }
  }
  return out;
}

/** A channel message inside the frame it arrives in. Internal to the editor. */
@Component({
  selector: 'andes-rich-text-channel-preview',
  imports: [AndesAvatar, AndesAvatarFallback, NgTemplateOutlet],
  templateUrl: './rich-text-channel-preview.html',
  styleUrl: './rich-text-channel-preview.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesRichTextChannelPreview {
  readonly profile = input.required<AndesChannelProfile>();
  readonly preview = input.required<AndesChannelPreview>();
  readonly message = input.required<AndesChannelMessage>();
  readonly sender = input.required<string>();
  readonly dark = input(false);
  readonly labels = input.required<AndesRichTextLabels>();
  readonly frames = input<readonly AndesRichTextChannelFrame[]>([]);

  protected readonly custom = computed(() =>
    this.frames().find((entry) => entry.frame() === this.preview().frame),
  );
  protected readonly theme = computed(() => {
    const preview = this.preview();
    return (this.dark() ? preview.darkTheme : preview.theme) ?? {};
  });
  protected readonly lines = computed(() =>
    lines(this.message().fields['body'] ?? '', this.profile()),
  );
  /** The other fields, in the order the profile names them. */
  protected readonly headings = computed(() =>
    (this.profile().fields ?? [])
      .map((field) => ({
        key: field.key,
        text: this.message().fields[field.key] ?? '',
      }))
      .filter((field) => field.text !== ''),
  );
  protected readonly initial = computed(() => this.sender().charAt(0));

  protected clamp(part: string): number | null {
    return this.preview().lines?.[part] ?? null;
  }
}
