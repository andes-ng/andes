import type { Meta, StoryObj } from '@storybook/angular-vite';

import type { AndesDropdownMenuItemDef } from '../dropdown-menu';
import { AREA_STYLE, OUTPUT_STYLE } from '../../testing/context-menu-story-kit';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';

const meta: Meta<AndesContextMenu> = {
  title: 'Navigation/Context Menu/Async items',
  component: AndesContextMenu,
};

export default meta;

type Story = StoryObj<AndesContextMenu>;

/** Stands for a request: the answer arrives after a moment. */
const later = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), 900));

/**
 * `items` as a function of the area's context. A loading row shows until it answers; a
 * failure says so instead, and reaches the application's `ErrorHandler`.
 */
export const FromTheContext: Story = {
  render: () => ({
    moduleMetadata: { imports: [AndesContextMenu, AndesContextMenuTrigger] },
    props: {
      last: 'Right-click a document',
      // Storybook writes props onto the component instance, so this is named apart from its members.
      actionsFor: (
        context: unknown,
      ): Promise<readonly AndesDropdownMenuItemDef[]> =>
        context === 'offline'
          ? later(null).then(() => Promise.reject(new Error('Offline')))
          : later<readonly AndesDropdownMenuItemDef[]>(
              context === 'draft'
                ? [
                    { key: 'publish', label: 'Publish' },
                    { key: 'discard', label: 'Discard draft', danger: true },
                  ]
                : [
                    { key: 'unpublish', label: 'Unpublish' },
                    { key: 'history', label: 'Version history' },
                    { key: 'share', label: 'Share' },
                  ],
            ),
    },
    template: `
      <andes-context-menu
        #menu="andesContextMenu"
        [items]="actionsFor"
        loadingLabel="Loading actions"
        (itemClick)="last = $event.key + ' on the ' + $event.context + ' document'"
      />
      <div style="display: flex; flex-wrap: wrap; gap: 1rem;">
        @for (area of ['draft', 'published', 'offline']; track area) {
          <div
            [andesContextMenuTrigger]="menu"
            [andesContextMenuContext]="area"
            tabindex="0"
            role="region"
            [attr.aria-label]="area + ' document. Right-click for actions.'"
            style="${AREA_STYLE} width: 12rem;"
          >
            {{ area === 'offline' ? 'Request that fails' : area + ' document' }}
          </div>
        }
      </div>
      <p style="${OUTPUT_STYLE}" aria-live="polite">{{ last }}</p>
    `,
  }),
};
