import { Location } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';

import { AndesLink } from './link';
import { AndesLinkAnchor } from './link-anchor';

@Component({ template: '' })
class BlankComponent {}

@Component({
  imports: [AndesLink, AndesLinkAnchor, RouterLink],
  template: `<andes-link [disabled]="disabled()" type="secondary"
    ><a andesLinkAnchor routerLink="/invoices">Invoices</a></andes-link
  >`,
})
class RoutedHostComponent {
  readonly disabled = signal(false);
}

async function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'invoices', component: BlankComponent }]),
    ],
  });
  const fixture = TestBed.createComponent(RoutedHostComponent);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    el,
    anchors: () => el.querySelectorAll('a'),
    anchor: () => el.querySelector('a') as HTMLAnchorElement,
    location: TestBed.inject(Location),
  };
}

describe('andes-link with a router anchor', () => {
  it('draws the projected anchor as its only anchor, keeping the href of the router', async () => {
    const { anchors, anchor } = await setup();

    expect(anchors()).toHaveLength(1);
    expect(anchor().getAttribute('href')).toBe('/invoices');
    expect(anchor().classList).toContain('andes-link');
    expect(anchor().textContent?.trim()).toBe('Invoices');
  });

  it('navigates inside the application on click, without leaving the page', async () => {
    const { fixture, anchor, location } = await setup();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    anchor().dispatchEvent(click);
    await fixture.whenStable();

    expect(click.defaultPrevented).toBe(true);
    expect(location.path()).toBe('/invoices');
  });

  it('does not navigate while disabled, and says it is unavailable', async () => {
    const { fixture, host, anchor, location } = await setup().then((all) => ({
      ...all,
      host: all.fixture.componentInstance,
    }));
    host.disabled.set(true);
    await fixture.whenStable();

    anchor().click();
    await fixture.whenStable();

    expect(location.path()).toBe('');
    expect(anchor().getAttribute('aria-disabled')).toBe('true');
    expect(anchor().getAttribute('tabindex')).toBe('-1');
  });
});
