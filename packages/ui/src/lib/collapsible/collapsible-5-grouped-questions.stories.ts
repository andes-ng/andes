import { NgIcon } from '@ng-icons/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CHEVRON,
  COLLAPSIBLE_STORY_STYLES as styles,
  collapsibleIcons,
} from '../../testing/collapsible-story-kit';
import { AndesButton } from '../button';
import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleTrigger } from './collapsible-trigger';

const meta: Meta<AndesCollapsible> = {
  title: 'Data Display/Collapsible/Grouped questions',
  component: AndesCollapsible,
};

export default meta;

type Story = StoryObj<AndesCollapsible>;

/** Collapsibles with the same `group` hold one open at a time, wherever each of them sits. */
export const Questions: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        NgIcon,
        AndesButton,
        AndesCollapsible,
        AndesCollapsibleTrigger,
        AndesCollapsibleContent,
      ],
      providers: [collapsibleIcons],
    },
    styles,
    props: {
      questions: [
        {
          title: 'When does my order ship?',
          answer: 'Within two business days.',
        },
        {
          title: 'Can I return an item?',
          answer: 'Yes, for free during 30 days.',
        },
        {
          title: 'Which cards do you accept?',
          answer: 'All major credit and debit cards.',
        },
      ],
    },
    template: `
      <div class="panel">
        @for (question of questions; track question.title) {
          <andes-collapsible class="item" group="store-questions" [open]="$first">
            <andes-button variant="ghost" fullWidth andesCollapsibleTrigger>{{ question.title }} ${CHEVRON}</andes-button>
            <andes-collapsible-content><div class="body">{{ question.answer }}</div></andes-collapsible-content>
          </andes-collapsible>
        }
      </div>
    `,
  }),
};
