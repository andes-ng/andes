import { NgIcon } from '@ng-icons/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CHEVRON,
  COLLAPSIBLE_STORY_STYLES,
  collapsibleIcons,
} from '../../testing/collapsible-story-kit';
import { AndesButton } from '../button';
import { AndesDatePicker } from '../date-picker';
import { AndesFormField } from '../form-field';
import { AndesInput } from '../input';
import { AndesSelect } from '../select';
import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleTrigger } from './collapsible-trigger';

const meta: Meta<AndesCollapsible> = {
  title: 'Data Display/Collapsible/Filters',
  component: AndesCollapsible,
};

export default meta;

type Story = StoryObj<AndesCollapsible>;

/** Secondary filters stay out of the way until they are asked for. */
export const AdvancedFilters: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        NgIcon,
        AndesButton,
        AndesDatePicker,
        AndesFormField,
        AndesInput,
        AndesSelect,
        AndesCollapsible,
        AndesCollapsibleTrigger,
        AndesCollapsibleContent,
      ],
      providers: [collapsibleIcons],
    },
    props: {
      statuses: [
        { value: 'any', label: 'Any' },
        { value: 'paid', label: 'Paid' },
        { value: 'overdue', label: 'Overdue' },
      ],
    },
    styles: [
      ...COLLAPSIBLE_STORY_STYLES,
      `.filters { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; padding-top: 0.75rem; }`,
    ],
    template: `
      <andes-collapsible class="panel" style="width: 30rem;">
        <div class="row">
          <andes-input style="flex: 1;" aria-label="Search invoices" placeholder="Search invoices" />
          <andes-button variant="outline" andesCollapsibleTrigger>
            <ng-icon slot="icon-start" name="lucideSlidersHorizontal" aria-hidden="true" />
            Filters ${CHEVRON}
          </andes-button>
        </div>
        <andes-collapsible-content>
          <div class="filters">
            <andes-form-field label="Status"><andes-select value="any" [options]="statuses" /></andes-form-field>
            <andes-form-field label="Customer"><andes-input placeholder="Any customer" /></andes-form-field>
            <andes-form-field label="From"><andes-date-picker /></andes-form-field>
            <andes-form-field label="To"><andes-date-picker /></andes-form-field>
          </div>
        </andes-collapsible-content>
      </andes-collapsible>
    `,
  }),
};
