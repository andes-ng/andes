import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArchive, lucideSend, lucideTrash2 } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  SPLITTER_BAR as bar,
  SPLITTER_FRAME as frame,
  SPLITTER_MUTED as muted,
  SPLITTER_PANE as pane,
} from '../../testing/splitter-story-kit';
import { AndesButton } from '../button';
import { AndesInput } from '../input';
import { AndesTextarea } from '../textarea';
import { AndesSplitter } from './splitter';
import { AndesSplitterPanel } from './splitter-panel';

const messages = [
  {
    from: 'Rosa Quispe',
    subject: 'Purchase order 4471',
    body: 'The supplier confirmed delivery for Thursday morning.',
  },
  {
    from: 'Luis Paredes',
    subject: 'Stock count, aisle 3',
    body: 'Two boxes of preserves are missing from the shelf.',
  },
  {
    from: 'Accounting',
    subject: 'Month end close',
    body: 'Please send the pending receipts before Friday.',
  },
];

const meta: Meta<AndesSplitter> = {
  title: 'Layout/Splitter/Examples/Mail',
  component: AndesSplitter,
  decorators: [
    moduleMetadata({
      imports: [
        AndesButton,
        AndesInput,
        AndesSplitter,
        AndesSplitterPanel,
        AndesTextarea,
        NgIcon,
      ],
      providers: [provideIcons({ lucideArchive, lucideSend, lucideTrash2 })],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSplitter>;

/** Folders, message list and reading pane. The folders fold to a rail, and the whole layout stacks in a narrow container. */
export const Mail: Story = {
  render: () => ({
    props: { messages, open: signal(messages[0]) },
    template: `
      <div style="${frame} height: 480px;">
        <andes-splitter stackBelow="640">
          <andes-splitter-panel size="160" min="120" collapsible>
            <nav aria-label="Folders" style="display: grid; gap: 4px; padding: 8px;">
              <andes-button size="sm" variant="secondary" aria-current="true">Inbox</andes-button>
              <andes-button size="sm" variant="ghost">Sent</andes-button>
              <andes-button size="sm" variant="ghost">Drafts</andes-button>
            </nav>
          </andes-splitter-panel>
          <andes-splitter-panel size="34%" min="160" [snap]="['34%']">
            <div style="${pane}">
              <andes-input aria-label="Search mail" placeholder="Search mail" clearable />
              <ul style="list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 4px;">
                @for (message of messages; track message.subject) {
                  <li><andes-button fullWidth size="sm" [variant]="open() === message ? 'secondary' : 'ghost'" [aria-current]="open() === message ? 'true' : undefined" (click)="open.set(message)">{{ message.from }}</andes-button></li>
                }
              </ul>
            </div>
          </andes-splitter-panel>
          <andes-splitter-panel min="200">
            <div style="${bar}">
              <andes-button size="sm" variant="ghost"><ng-icon name="lucideArchive" />Archive</andes-button>
              <andes-button size="sm" variant="ghost"><ng-icon name="lucideTrash2" />Delete</andes-button>
            </div>
            <div style="${pane}">
              <strong>{{ open().subject }}</strong>
              <p style="${muted}">{{ open().from }}</p>
              <p>{{ open().body }}</p>
              <andes-textarea aria-label="Reply" placeholder="Write a reply" [rows]="3" />
              <div style="margin-top: 8px;"><andes-button size="sm"><ng-icon name="lucideSend" />Send</andes-button></div>
            </div>
          </andes-splitter-panel>
        </andes-splitter>
      </div>`,
  }),
};
