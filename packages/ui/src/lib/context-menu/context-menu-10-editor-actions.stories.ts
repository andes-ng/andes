import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBold,
  lucideItalic,
  lucideRemoveFormatting,
  lucideUnderline,
} from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { OUTPUT_STYLE, TEXT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Editor actions',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

/** Formatting commands of a document block, each with the shortcut an editor would use. */
export const EditorActions: Story = {
  render: () => {
    const marks = signal<ReadonlySet<string>>(new Set());
    return {
      moduleMetadata: {
        imports: [
          NgIcon,
          AndesContextMenu,
          AndesContextMenuTrigger,
          AndesDropdownMenuItem,
          AndesDropdownMenuSeparator,
        ],
        providers: [
          provideIcons({
            lucideBold,
            lucideItalic,
            lucideRemoveFormatting,
            lucideUnderline,
          }),
        ],
      },
      props: {
        marks,
        toggle: (key: string) =>
          marks.update((current) => {
            const next = new Set(key === 'clear' ? [] : current);
            if (key !== 'clear' && !next.delete(key)) next.add(key);
            return next;
          }),
      },
      template: `
        <andes-context-menu (itemClick)="toggle($event.key)">
          <div
            andesContextMenuTrigger
            tabindex="0"
            role="region"
            aria-label="Paragraph. Right-click for formatting."
            style="box-sizing: border-box; max-width: 26rem; padding: 1rem; border: 1px solid var(--andes-color-border); border-radius: var(--andes-radius-md); ${TEXT_STYLE}"
          >
            <p
              style="margin: 0;"
              [style.font-weight]="marks().has('bold') ? 'bold' : null"
              [style.font-style]="marks().has('italic') ? 'italic' : null"
              [style.text-decoration]="marks().has('underline') ? 'underline' : null"
            >
              The quarterly report is due on Friday. Right-click this paragraph to format it.
            </p>
          </div>
          <andes-dropdown-menu-item key="bold" shortcut="Mod+B">
            <ng-icon slot="icon-start" name="lucideBold" /> Bold
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="italic" shortcut="Mod+I">
            <ng-icon slot="icon-start" name="lucideItalic" /> Italic
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-item key="underline" shortcut="Mod+U">
            <ng-icon slot="icon-start" name="lucideUnderline" /> Underline
          </andes-dropdown-menu-item>
          <andes-dropdown-menu-separator />
          <andes-dropdown-menu-item key="clear" shortcut="Mod+Shift+X">
            <ng-icon slot="icon-start" name="lucideRemoveFormatting" /> Clear formatting
          </andes-dropdown-menu-item>
        </andes-context-menu>
        <p style="${OUTPUT_STYLE}" aria-live="polite">
          Formatting: {{ marks().size ? [...marks()].join(', ') : 'none' }}
        </p>
      `,
    };
  },
};
