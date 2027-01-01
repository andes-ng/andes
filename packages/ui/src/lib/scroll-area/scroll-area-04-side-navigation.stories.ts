import { signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideFileText,
  lucidePanelLeftClose,
  lucidePanelLeftOpen,
} from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { about, SCROLL_AREA_STYLES } from '../../testing/scroll-area-story-kit';
import { AndesButton } from '../button';
import { AndesScrollArea } from './scroll-area';

const meta: Meta<AndesScrollArea> = {
  title: 'Layout/ScrollArea/Side navigation',
  component: AndesScrollArea,
};

export default meta;

type Story = StoryObj<AndesScrollArea>;

export const KeptPosition: Story = {
  name: 'Kept position',
  parameters: about(
    'restoreKey brings the reader back to the same place: scroll, hide the navigation and show it again.',
  ),
  render: () => {
    const open = signal(true);
    const current = signal(1);
    return {
      moduleMetadata: {
        imports: [AndesButton, NgIcon],
        providers: [
          provideIcons({
            lucideFileText,
            lucidePanelLeftClose,
            lucidePanelLeftOpen,
          }),
        ],
      },
      props: {
        open,
        current,
        sections: Array.from({ length: 30 }, (_, i) => i + 1),
      },
      styles: SCROLL_AREA_STYLES,
      template: `
        <div class="stack">
          <andes-button size="sm" variant="outline" (click)="open.set(!open())">
            <ng-icon [name]="open() ? 'lucidePanelLeftClose' : 'lucidePanelLeftOpen'" aria-hidden="true" />
            {{ open() ? 'Hide navigation' : 'Show navigation' }}
          </andes-button>
          @if (open()) {
            <andes-scroll-area class="box" style="width: 14rem;" aria-label="Sections" restoreKey="sections" edgeShadow>
              <nav class="nav" aria-label="Documentation">
                @for (section of sections; track section) {
                  <andes-button size="sm" fullWidth [variant]="current() === section ? 'secondary' : 'ghost'" [aria-current]="current() === section ? 'page' : undefined" (click)="current.set(section)">
                    <ng-icon name="lucideFileText" aria-hidden="true" />
                    Section {{ section }}
                  </andes-button>
                }
              </nav>
            </andes-scroll-area>
          }
        </div>
      `,
    };
  },
};
