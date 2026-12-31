import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  card,
  withDescription,
  withDividerKit,
} from '../../testing/divider-story-kit';
import { AndesDivider } from './divider';

const meta: Meta<AndesDivider> = {
  title: 'Layout/Divider/Compositions',
  component: AndesDivider,
  tags: ['autodocs'],
  decorators: [withDescription, withDividerKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesDivider>;

export const SignInOptions: Story = {
  name: 'Sign-in options',
  parameters: about('A plain label between two ways of doing the same thing.'),
  render: () => ({
    props: { card },
    template: `<div [style]="card"><div style="display: flex; flex-direction: column;"><andes-button fullWidth>Continue with email</andes-button><andes-divider plain>or</andes-divider><andes-button variant="outline" fullWidth>Continue with a passkey</andes-button></div></div>`,
  }),
};

export const CardSections: Story = {
  name: 'Sections of a card',
  parameters: about('Dashed lines split a summary from its total.'),
  render: () => ({
    props: { card },
    template: `<div [style]="card"><p style="margin: 0;"><strong>Order 1042</strong></p><andes-divider size="sm" /><p style="margin: 0;">Notebook, 2 units</p><p style="margin: 0;">Desk lamp, 1 unit</p><andes-divider dashed size="sm" /><p style="margin: 0;"><strong>Total: 84.00</strong></p></div>`,
  }),
};

export const MetaLine: Story = {
  name: 'Meta line',
  parameters: about('Short facts about one item, separated in a single line.'),
  render: () => ({
    props: { card },
    template: `<div [style]="card"><p style="margin: 0;"><strong>Quarterly report</strong></p><p style="margin: 0; color: var(--andes-color-muted-foreground);">PDF<andes-divider orientation="vertical" decorative />12 pages<andes-divider orientation="vertical" decorative />Updated today</p></div>`,
  }),
};
