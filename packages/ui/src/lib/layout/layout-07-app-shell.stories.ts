import { type Meta, type StoryObj } from '@storybook/angular-vite';

import {
  LAYOUT_STYLES,
  MENU,
  withDescription,
  withLayoutKit,
} from '../../testing/layout-story-kit';
import { AndesSidebar } from './sidebar';

const meta: Meta<AndesSidebar> = {
  title: 'Layout/Layout/App shell',
  component: AndesSidebar,
  tags: ['autodocs'],
  decorators: [withDescription, withLayoutKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesSidebar>;

const customer = (order: string, name: string, status: string, total: string) =>
  `<tr andesTableRow><td andesTableCell>${order}</td><td andesTableCell>${name}</td><td andesTableCell>${status}</td><td andesTableCell align="end">${total}</td></tr>`;

const stat = (label: string, value: string) =>
  `<andes-card><andes-card-content><andes-text type="secondary">${label}</andes-text><span class="value">${value}</span></andes-card-content></andes-card>`;

export const AdminLayout: Story = {
  parameters: {
    layout: 'fullscreen',
    fillsViewport: true,
    docs: {
      story: { inline: false, iframeHeight: 640 },
      description: {
        story:
          'A whole admin screen with a collapsible sidebar, a header with search and a page of figures and orders.',
      },
    },
  },
  render: () => ({
    styles: [LAYOUT_STYLES],
    template: `
      <andes-sidebar-provider storageKey="andes-story-admin-sidebar">
        <andes-sidebar collapsible="icon" label="Main navigation">
          ${MENU}
        </andes-sidebar>
        <andes-sidebar-inset>
          <header class="bar">
            <andes-sidebar-trigger />
            <andes-text strong>Dashboard</andes-text>
            <span class="grow"></span>
            <andes-input type="search" size="sm" placeholder="Search orders" aria-label="Search orders" />
          </header>
          <main class="pad">
            <div class="cards">
              ${stat('Revenue', 'S/ 84,200')}
              ${stat('Open orders', '128')}
              ${stat('Low stock', '14')}
              ${stat('Customers', '2,310')}
            </div>
            <andes-table>
              <caption andesTableCaption>Recent orders</caption>
              <thead andesTableHeader>
                <tr andesTableRow><th andesTableHead>Order</th><th andesTableHead>Customer</th><th andesTableHead>Status</th><th andesTableHead align="end">Total</th></tr>
              </thead>
              <tbody andesTableBody>
                ${customer('#1042', 'Minera Andina', 'Shipped', 'S/ 4,820')}
                ${customer('#1041', 'Textiles del Sur', 'Open', 'S/ 1,260')}
                ${customer('#1040', 'Café Selva', 'Open', 'S/ 9,075')}
              </tbody>
            </andes-table>
          </main>
        </andes-sidebar-inset>
      </andes-sidebar-provider>`,
  }),
};
