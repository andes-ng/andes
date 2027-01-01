import { Injectable, Signal, WritableSignal } from '@angular/core';

interface GroupMember {
  readonly group: Signal<string | undefined>;
  readonly open: WritableSignal<boolean>;
  readonly isDisabled: Signal<boolean>;
}

/** Every live collapsible of the application, so one that opens can close the rest of its group. */
@Injectable({ providedIn: 'root' })
export class AndesCollapsibleGroups {
  private readonly members = new Set<GroupMember>();

  /** Returns the function that takes the member out again. */
  join(member: GroupMember): () => void {
    this.members.add(member);
    return () => this.members.delete(member);
  }

  /** A disabled member keeps the state it is frozen in. */
  closeOthers(opened: GroupMember): void {
    const group = opened.group();
    for (const member of this.members) {
      if (
        member !== opened &&
        member.group() === group &&
        !member.isDisabled()
      ) {
        member.open.set(false);
      }
    }
  }
}
