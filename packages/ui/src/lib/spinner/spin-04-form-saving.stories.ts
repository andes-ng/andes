import { signal } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCard, AndesCardContent } from '../card';
import { AndesCheckbox } from '../checkbox';
import { AndesFormField } from '../form-field';
import { AndesInput } from '../input';
import {
  about,
  column,
  withDescription,
} from '../../testing/divider-story-kit';
import { AndesSpin } from './spin';

const meta: Meta<AndesSpin> = {
  title: 'Feedback/Spin/Form saving',
  component: AndesSpin,
  decorators: [
    withDescription,
    moduleMetadata({
      imports: [
        AndesButton,
        AndesCard,
        AndesCardContent,
        AndesCheckbox,
        AndesFormField,
        AndesInput,
      ],
    }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<AndesSpin>;

export const FormSaving: Story = {
  name: 'Saving a form',
  parameters: about(
    'The veil stops the pointer but not the keyboard, so the controls are disabled while the form saves.',
  ),
  render: () => {
    const saving = signal(false);
    return {
      props: {
        column,
        saving,
        save() {
          saving.set(true);
          setTimeout(() => saving.set(false), 2000);
        },
      },
      template: `
        <div [style]="column">
          <andes-card>
            <andes-card-content>
              <andes-spin [spinning]="saving()" tip="Saving profile">
                <div style="display: grid; gap: 1rem; justify-items: start;">
                  <andes-form-field label="Display name">
                    <andes-input value="Ada Byron" [disabled]="saving()" />
                  </andes-form-field>
                  <andes-checkbox [disabled]="saving()">Send me a weekly summary</andes-checkbox>
                  <andes-button [disabled]="saving()" (click)="save()">Save profile</andes-button>
                </div>
              </andes-spin>
            </andes-card-content>
          </andes-card>
        </div>`,
    };
  },
};
