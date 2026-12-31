import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesCollapsible } from './collapsible';

@Component({
  imports: [AndesCollapsible],
  template: `<andes-collapsible group="faq" [(open)]="first" />
    <andes-collapsible group="faq" [(open)]="second" />
    <andes-collapsible group="faq" [(open)]="frozen" [disabled]="true" />
    <andes-collapsible group="other" [(open)]="other" />
    <andes-collapsible [(open)]="alone" />`,
})
class HostComponent {
  readonly first = signal(false);
  readonly second = signal(false);
  readonly frozen = signal(false);
  readonly other = signal(false);
  readonly alone = signal(false);
}

@Component({
  imports: [AndesCollapsible],
  template: `<andes-collapsible group="preset" [open]="true" />
    <andes-collapsible group="preset" [open]="true" />`,
})
class BothOpenComponent {}

describe('AndesCollapsible group', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance };
  }

  it('closes the open sibling when another one opens, and tells its binding', async () => {
    const { fixture, host } = await setup();
    host.first.set(true);
    await fixture.whenStable();
    host.second.set(true);
    await fixture.whenStable();
    expect(host.second()).toBe(true);
    expect(host.first()).toBe(false);
  });

  it('leaves other groups and ungrouped ones open', async () => {
    const { fixture, host } = await setup();
    host.other.set(true);
    host.alone.set(true);
    await fixture.whenStable();
    host.first.set(true);
    await fixture.whenStable();
    expect(host.other()).toBe(true);
    expect(host.alone()).toBe(true);
  });

  it('keeps a disabled sibling as it is', async () => {
    const { fixture, host } = await setup();
    host.frozen.set(true);
    await fixture.whenStable();
    host.first.set(true);
    await fixture.whenStable();
    expect(host.frozen()).toBe(true);
  });

  it('never starts with two of a group open', async () => {
    const fixture = TestBed.createComponent(BothOpenComponent);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('[data-state="open"]')).toHaveLength(1);
  });
});
