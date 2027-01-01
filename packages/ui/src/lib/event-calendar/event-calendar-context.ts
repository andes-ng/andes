import type { AndesEventCalendarContextKind } from './event-calendar-types';

/** One entry of the default context menu, by what it does. */
export type AndesContextAction =
  | 'details'
  | 'edit'
  | 'duplicate'
  | 'copy'
  | 'color'
  | 'delete'
  | 'viewDay'
  | 'viewWeek'
  | 'goToDay'
  | 'newEvent'
  | 'newEventDay'
  | 'paste'
  | 'openList'
  | 'save'
  | 'moreOptions'
  | 'discard';

/** What decides the entries of a menu. */
export interface AndesContextFacts {
  readonly kind: AndesEventCalendarContextKind;
  readonly draft: boolean;
  /** The calendar is editable. */
  readonly editable: boolean;
  /** The event may be changed (not disabled, not locked). */
  readonly canEdit: boolean;
  /** The editor dialog is on. */
  readonly editor: boolean;
  readonly view: string;
  /** An event was copied. */
  readonly clipboard: boolean;
}

/** An entry with whether it can be used now. */
export interface AndesContextEntry {
  readonly action: AndesContextAction;
  /** A line goes before it. */
  readonly separated?: boolean;
}

/** The entries of the default menu for a target, in order. Pure, so each case is a spec. */
export function contextEntries(facts: AndesContextFacts): AndesContextEntry[] {
  const out: AndesContextEntry[] = [];
  const add = (action: AndesContextAction, separated = false) =>
    out.push({ action, separated });
  if (facts.draft) {
    add('save');
    if (facts.editor) {
      add('moreOptions');
    }
    add('discard', true);
    return out;
  }
  switch (facts.kind) {
    case 'event': {
      add('details');
      if (facts.editable && facts.canEdit) {
        if (facts.editor) {
          add('edit');
        }
        add('duplicate');
        add('copy');
        add('color');
      }
      if (facts.view !== 'day') {
        add('viewDay', true);
      }
      if (facts.editable && facts.canEdit) {
        add('delete', true);
      }
      break;
    }
    case 'slot': {
      if (facts.editable) {
        add('newEvent');
        if (facts.clipboard) {
          add('paste');
        }
      }
      if (facts.view !== 'day') {
        add('goToDay', facts.editable);
      }
      if (facts.view !== 'week') {
        add('viewWeek');
      }
      break;
    }
    case 'day': {
      if (facts.view !== 'day') {
        add('viewDay');
      }
      if (facts.view !== 'week') {
        add('viewWeek');
      }
      if (facts.editable) {
        add('newEventDay', out.length > 0);
      }
      break;
    }
    case 'more': {
      add('openList');
      if (facts.view !== 'day') {
        add('viewDay');
      }
      break;
    }
  }
  return out;
}
