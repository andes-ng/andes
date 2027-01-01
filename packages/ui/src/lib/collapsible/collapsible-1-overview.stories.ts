import { NgIcon } from '@ng-icons/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CHEVRON,
  COLLAPSIBLE_STORY_STYLES as styles,
  collapsibleIcons,
} from '../../testing/collapsible-story-kit';
import { AndesButton } from '../button';
import { AndesInput } from '../input';
import { AndesTextarea } from '../textarea';
import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleLazy } from './collapsible-lazy';
import { AndesCollapsibleTrigger } from './collapsible-trigger';

const moduleMetadata = {
  imports: [
    NgIcon,
    AndesButton,
    AndesInput,
    AndesTextarea,
    AndesCollapsible,
    AndesCollapsibleTrigger,
    AndesCollapsibleContent,
    AndesCollapsibleLazy,
  ],
  providers: [collapsibleIcons],
};

const meta: Meta<AndesCollapsible> = {
  title: 'Data Display/Collapsible/Overview',
  component: AndesCollapsible,
  tags: ['autodocs'],
  argTypes: {
    open: { control: 'boolean' },
    disabled: { control: 'boolean' },
    openChange: { action: 'openChange' },
  },
  args: { open: false, disabled: false },
  render: (args) => ({
    moduleMetadata,
    props: args,
    styles,
    template: `
      <andes-collapsible class="panel" [(open)]="open" [disabled]="disabled" (openChange)="openChange($event)">
        <div class="row">
          <h4>3 repositories starred</h4>
          <andes-button size="icon-sm" variant="ghost" andesCollapsibleTrigger aria-label="Toggle list">
            <ng-icon name="lucideChevronsUpDown" aria-hidden="true" />
          </andes-button>
        </div>
        <div class="item">andes-ng/ui</div>
        <andes-collapsible-content>
          <div class="item">andes-ng/tokens</div>
          <div class="item">andes-ng/primitives</div>
        </andes-collapsible-content>
      </andes-collapsible>
    `,
  }),
};

export default meta;

type Story = StoryObj<AndesCollapsible>;

/** An `andes-button` is the usual trigger: its inner button reports the expanded state. */
export const Default: Story = {};

/**
 * The four combinations of `open` and `disabled`. A disabled collapsible keeps its current state
 * and ignores its triggers, whichever state it is frozen in.
 */
export const States: Story = {
  render: () => ({
    moduleMetadata,
    styles,
    template: `
      <div class="panel">
        <andes-collapsible class="item">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Closed (default) ${CHEVRON}</andes-button>
          <andes-collapsible-content><div class="body">Closed until the trigger is used.</div></andes-collapsible-content>
        </andes-collapsible>
        <andes-collapsible class="item" [open]="true">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Open by default ${CHEVRON}</andes-button>
          <andes-collapsible-content><div class="body">Starts expanded.</div></andes-collapsible-content>
        </andes-collapsible>
        <andes-collapsible class="item" [disabled]="true">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Disabled, closed ${CHEVRON}</andes-button>
          <andes-collapsible-content><div class="body">Never shown.</div></andes-collapsible-content>
        </andes-collapsible>
        <andes-collapsible class="item" [open]="true" [disabled]="true">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Disabled, open ${CHEVRON}</andes-button>
          <andes-collapsible-content><div class="body">Stays visible and cannot be collapsed.</div></andes-collapsible-content>
        </andes-collapsible>
      </div>
    `,
  }),
};

/** Any other element gets `role="button"`, a tab stop and Enter/Space handling. */
export const CustomTriggerElements: Story = {
  render: () => ({
    moduleMetadata,
    styles,
    template: `
      <div class="panel">
        <andes-collapsible class="item">
          <andes-collapsible-trigger class="row">Element trigger ${CHEVRON}</andes-collapsible-trigger>
          <andes-collapsible-content><div class="body">Any element can toggle the region.</div></andes-collapsible-content>
        </andes-collapsible>
        <andes-collapsible class="item">
          <div andesCollapsibleTrigger class="row" style="cursor: pointer;">Block trigger ${CHEVRON}</div>
          <andes-collapsible-content><div class="body">A block with a button role keeps its text.</div></andes-collapsible-content>
        </andes-collapsible>
      </div>
    `,
  }),
};

/** Open state is a model, so a parent can drive it and listen to changes. */
export const ControlledFromOutside: Story = {
  render: () => ({
    moduleMetadata,
    styles,
    props: { open: false, log: [] as string[] },
    template: `
      <div class="panel">
        <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
          <andes-button size="sm" variant="outline" (click)="open = true">Expand</andes-button>
          <andes-button size="sm" variant="outline" (click)="open = false">Collapse</andes-button>
        </div>
        <andes-collapsible [(open)]="open" (openChange)="log = [($event ? 'opened' : 'closed'), ...log].slice(0, 3)">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Shipping details ${CHEVRON}</andes-button>
          <andes-collapsible-content>
            <div class="body"><p>Ships within two business days.</p><p>Free returns for 30 days.</p></div>
          </andes-collapsible-content>
        </andes-collapsible>
        <p>State: {{ open ? 'open' : 'closed' }} - last events: {{ log.join(', ') || 'none' }}</p>
      </div>
    `,
  }),
};

/** Several triggers can share one region; each one reports the same expanded state. */
export const MultipleTriggers: Story = {
  render: () => ({
    moduleMetadata,
    styles,
    template: `
      <andes-collapsible class="panel">
        <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Top trigger ${CHEVRON}</andes-button>
        <andes-collapsible-content><div class="body">Shared region.</div></andes-collapsible-content>
        <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Bottom trigger ${CHEVRON}</andes-button>
      </andes-collapsible>
    `,
  }),
};

/**
 * The `andesCollapsibleLazy` template is created on first open. `unmountOnClose` destroys it after
 * each collapse (the notes reset) and `forceMount` builds it up front.
 */
export const LazyContent: Story = {
  render: () => ({
    moduleMetadata,
    styles,
    template: `
      <div class="panel">
        <andes-collapsible class="item">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Activity, loads on first open ${CHEVRON}</andes-button>
          <andes-collapsible-content>
            <ng-template andesCollapsibleLazy>
              <div class="body"><p>Rendered when first opened.</p><p>Invoice 1042 paid by Acme Corp.</p></div>
            </ng-template>
          </andes-collapsible-content>
        </andes-collapsible>
        <andes-collapsible class="item">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Draft notes, unmounted on close ${CHEVRON}</andes-button>
          <andes-collapsible-content unmountOnClose>
            <ng-template andesCollapsibleLazy>
              <div class="body"><andes-textarea rows="3" aria-label="Notes" /></div>
            </ng-template>
          </andes-collapsible-content>
        </andes-collapsible>
        <andes-collapsible class="item">
          <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>Advanced options, built up front ${CHEVRON}</andes-button>
          <andes-collapsible-content forceMount>
            <ng-template andesCollapsibleLazy>
              <div class="body"><andes-input size="sm" aria-label="Reference" placeholder="Reference" /></div>
            </ng-template>
          </andes-collapsible-content>
        </andes-collapsible>
      </div>
    `,
  }),
};
