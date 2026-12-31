import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBold, lucideItalic, lucideLink } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesTooltip, AndesTooltipTrigger } from '../tooltip';
import { AndesKbd } from './kbd';

const meta: Meta<AndesKbd> = {
  title: 'General/Kbd/Tooltips',
  component: AndesKbd,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        AndesKbd,
        AndesButton,
        AndesTooltip,
        AndesTooltipTrigger,
        NgIcon,
      ],
      providers: [provideIcons({ lucideBold, lucideItalic, lucideLink })],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesKbd>;

/** Hover or focus a button: the tooltip names the action and shows its keys. */
export const WithShortcut: Story = {
  name: 'Tooltip with shortcut',
  render: () => ({
    props: {
      actions: [
        { label: 'Bold', icon: 'lucideBold', shortcut: 'Mod+B' },
        { label: 'Italic', icon: 'lucideItalic', shortcut: 'Mod+I' },
        { label: 'Insert link', icon: 'lucideLink', shortcut: 'Mod+K' },
      ],
    },
    template: `
      <div style="display: flex; gap: 0.5rem; padding: 3rem 1rem 1rem;">
        @for (action of actions; track action.label) {
          <andes-tooltip [content]="hint" [openDelay]="100">
            <andes-button andesTooltipTrigger variant="outline" size="icon" [aria-label]="action.label">
              <ng-icon [name]="action.icon" aria-hidden="true" />
            </andes-button>
          </andes-tooltip>
          <ng-template #hint>
            {{ action.label }}
            <andes-kbd
              size="sm"
              [shortcut]="action.shortcut"
              separator="none"
              style="--andes-kbd-bg: transparent; --andes-kbd-border: currentColor; --andes-kbd-color: currentColor;"
            />
          </ng-template>
        }
      </div>
    `,
  }),
};
