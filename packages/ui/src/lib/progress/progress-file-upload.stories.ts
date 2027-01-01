import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideUpload } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardHeader,
  AndesCardTitle,
} from '../card';
import {
  AndesUpload,
  type AndesUploadChangeEvent,
  type AndesUploadRequest,
} from '../upload';
import { AndesProgress } from './progress';

const CARD = 'width: min(360px, calc(100vw - 3rem));';
const STACK =
  'display: flex; flex-direction: column; align-items: flex-start; gap: var(--andes-space-3);';

type Phase = 'idle' | 'sending' | 'scanning' | 'done';

@Component({
  selector: 'andes-story-file-upload',
  imports: [
    AndesButton,
    AndesCard,
    AndesCardContent,
    AndesCardDescription,
    AndesCardHeader,
    AndesCardTitle,
    AndesProgress,
    AndesUpload,
    NgIcon,
  ],
  viewProviders: [provideIcons({ lucideUpload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <andes-card style="${CARD}">
      <andes-card-header>
        <andes-card-title>Upload a report</andes-card-title>
        <andes-card-description>{{ message() }}</andes-card-description>
      </andes-card-header>
      <andes-card-content style="${STACK}">
        <andes-progress
          style="width: 100%;"
          aria-label="Report upload"
          [percent]="percent()"
          [indeterminate]="phase() === 'scanning'"
          [status]="phase() === 'done' ? 'success' : undefined"
          [showInfo]="true"
        />
        <andes-upload
          [showUploadList]="false"
          [customRequest]="request"
          (changed)="onChanged($event)"
          aria-label="Report file"
        >
          <andes-button variant="secondary">
            <ng-icon name="lucideUpload" aria-hidden="true" />Choose a file
          </andes-button>
        </andes-upload>
      </andes-card-content>
    </andes-card>
  `,
})
class FileUploadDemo {
  protected readonly phase = signal<Phase>('idle');
  protected readonly percent = signal(0);
  protected readonly message = computed(
    () =>
      ({
        idle: 'No file chosen yet.',
        sending: 'Sending the file.',
        scanning: 'Checking the file. This takes an unknown time.',
        done: 'The file is ready.',
      })[this.phase()],
  );
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** A stand-in server, so the story needs no network. */
  protected readonly request: AndesUploadRequest = (options) => {
    let sent = 0;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      sent = Math.min(100, sent + 10);
      options.onProgress(sent);
      if (sent === 100) {
        clearInterval(this.timer);
        options.onSuccess({});
      }
    }, 250);
    return { abort: () => clearInterval(this.timer) };
  };

  protected onChanged({ file }: AndesUploadChangeEvent): void {
    if (file.status === 'uploading') {
      this.phase.set('sending');
      this.percent.set(file.percent ?? 0);
    } else if (file.status === 'done') {
      this.percent.set(100);
      this.phase.set('scanning');
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        clearInterval(this.timer);
        this.phase.set('done');
      }, 2500);
    }
  }
}

@Component({
  selector: 'andes-story-download',
  imports: [
    AndesButton,
    AndesCard,
    AndesCardContent,
    AndesCardDescription,
    AndesCardHeader,
    AndesCardTitle,
    AndesProgress,
    NgIcon,
  ],
  viewProviders: [provideIcons({ lucideDownload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <andes-card style="${CARD}">
      <andes-card-header>
        <andes-card-title>Training video</andes-card-title>
        <andes-card-description>
          {{ watched() }}% watched, {{ loaded() }}% downloaded.
        </andes-card-description>
      </andes-card-header>
      <andes-card-content style="${STACK}">
        <andes-progress
          style="width: 100%;"
          aria-label="Playback"
          [aria-valuetext]="
            watched() + '% watched, ' + loaded() + '% downloaded'
          "
          [percent]="watched()"
          [buffer]="loaded()"
        />
        <andes-button variant="secondary" (click)="advance()">
          <ng-icon name="lucideDownload" aria-hidden="true" />Load more
        </andes-button>
      </andes-card-content>
    </andes-card>
  `,
})
class DownloadDemo {
  protected readonly watched = signal(25);
  protected readonly loaded = signal(60);

  protected advance(): void {
    this.watched.update((value) => Math.min(100, value + 10));
    this.loaded.update((value) => Math.min(100, value + 20));
  }
}

const meta: Meta<AndesProgress> = {
  title: 'Feedback/Progress/File upload',
  component: AndesProgress,
  decorators: [moduleMetadata({ imports: [FileUploadDemo, DownloadDemo] })],
};

export default meta;

type Story = StoryObj<AndesProgress>;

/**
 * The bar follows the upload, turns `indeterminate` while the server checks the file (work of
 * unknown length), and ends with `status="success"`. Choose any file: nothing leaves the page.
 */
export const FileUpload: Story = {
  render: () => ({ template: `<andes-story-file-upload />` }),
};

/**
 * `buffer` is what has arrived ahead of the value, for downloads and media. Only the value is
 * announced, so `aria-valuetext` says both.
 */
export const Buffered: Story = {
  render: () => ({ template: `<andes-story-download />` }),
};
