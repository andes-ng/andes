import {
  Component,
  type TemplateRef,
  viewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBookOpen,
  lucideCreditCard,
  lucideFileText,
  lucideFolder,
  lucideHouse,
  lucideKeyboard,
  lucidePackage,
  lucidePalette,
  lucidePlus,
  lucideReceipt,
  lucideShoppingCart,
  lucideUser,
  lucideUserSearch,
  lucideUsers,
} from '@ng-icons/lucide';

import {
  andesCommandIsGroup,
  andesCommandIsSeparator,
  type AndesCommandEntry,
  type AndesCommandItem,
} from '../lib/command';

/*
 * What the Command stories share: their text style and the lucide icons of their items. An item
 * takes its icon as a template, so the icons are written here by name and swapped for templates.
 * Internal to the stories: excluded from the library build in `tsconfig.lib.json`.
 */

export const CAPTION =
  'font-family: var(--andes-font-family), sans-serif; font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground);';

const ICONS = {
  lucideBookOpen,
  lucideCreditCard,
  lucideFileText,
  lucideFolder,
  lucideHouse,
  lucideKeyboard,
  lucidePackage,
  lucidePalette,
  lucidePlus,
  lucideReceipt,
  lucideShoppingCart,
  lucideUser,
  lucideUserSearch,
  lucideUsers,
};

@Component({
  selector: 'andes-story-command-icons',
  imports: [NgIcon],
  viewProviders: [provideIcons(ICONS)],
  template: `
    @for (name of names; track name) {
      <ng-template #icon
        ><ng-icon [name]="name" size="1rem" aria-hidden="true"
      /></ng-template>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoryCommandIcons {
  protected readonly names = Object.keys(ICONS);
  private readonly templates = viewChildren<TemplateRef<unknown>>('icon');
  private readonly decorated = new WeakMap<
    readonly AndesCommandEntry[],
    readonly AndesCommandEntry[]
  >();
  private static readonly NONE: readonly AndesCommandEntry[] = [];

  /**
   * The entries with each `icon` name replaced by its template; the same array every time for
   * the same entries, so a template can call it. Empty until the templates exist.
   */
  decorate(
    entries: readonly AndesCommandEntry[],
  ): readonly AndesCommandEntry[] {
    const templates = this.templates();
    if (templates.length !== this.names.length) {
      return StoryCommandIcons.NONE;
    }
    let result = this.decorated.get(entries);
    if (!result) {
      const item = (source: AndesCommandItem): AndesCommandItem => {
        const icon =
          typeof source.icon === 'string'
            ? templates[this.names.indexOf(source.icon)]
            : source.icon;
        return {
          ...source,
          ...(icon ? { icon } : {}),
          ...(source.children
            ? { children: this.decorate(source.children) }
            : {}),
        };
      };
      result = entries.map((entry) => {
        if (andesCommandIsSeparator(entry)) {
          return entry;
        }
        return andesCommandIsGroup(entry)
          ? { ...entry, items: entry.items.map(item) }
          : item(entry);
      });
      this.decorated.set(entries, result);
    }
    return result;
  }
}
