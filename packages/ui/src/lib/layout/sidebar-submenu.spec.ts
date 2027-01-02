import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesSidebar } from './sidebar';
import { AndesSidebarMenuButton } from './sidebar-menu-button';
import {
  AndesSidebarContent,
  AndesSidebarMenu,
  AndesSidebarMenuItem,
  AndesSidebarMenuSub,
} from './sidebar-parts';
import { AndesSidebarProvider } from './sidebar-provider';

@Component({
  imports: [
    AndesSidebarProvider,
    AndesSidebar,
    AndesSidebarContent,
    AndesSidebarMenu,
    AndesSidebarMenuItem,
    AndesSidebarMenuSub,
    AndesSidebarMenuButton,
  ],
  template: `
    <andes-sidebar-provider [(open)]="open">
      <andes-sidebar collapsible="icon">
        <andes-sidebar-content>
          <andes-sidebar-menu>
            <andes-sidebar-menu-item>
              <andes-sidebar-menu-button id="orders" [(expanded)]="expanded"
                ><span>Orders</span></andes-sidebar-menu-button
              >
              <andes-sidebar-menu-sub
                ><andes-sidebar-menu-item
                  ><andes-sidebar-menu-button id="open" href="/open"
                    ><span>Open</span></andes-sidebar-menu-button
                  ></andes-sidebar-menu-item
                ></andes-sidebar-menu-sub
              >
            </andes-sidebar-menu-item>
          </andes-sidebar-menu>
        </andes-sidebar-content>
      </andes-sidebar>
    </andes-sidebar-provider>
  `,
})
class Host {
  readonly open = signal(true);
  readonly expanded = signal(false);
}

async function create() {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const q = (selector: string) =>
    fixture.nativeElement.querySelector(selector) as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    parent: () => q('#orders button'),
    child: () => q('#open a'),
    sub: () => q('andes-sidebar-menu-sub'),
  };
}

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('sidebar submenu that folds', () => {
  it('is announced as closed and hides its entries until it is pressed', async () => {
    const { fixture, host, parent, sub } = await create();
    expect(parent().getAttribute('aria-expanded')).toBe('false');
    expect(parent().getAttribute('aria-controls')).toBe(sub().id);
    expect(sub().hidden).toBe(true);

    parent().click();
    await settle(fixture);

    expect(host.expanded()).toBe(true);
    expect(parent().getAttribute('aria-expanded')).toBe('true');
    expect(sub().hidden).toBe(false);
  });

  it('opens the sidebar from the icon rail, where its entries are out of sight', async () => {
    const { fixture, host, parent } = await create();
    host.open.set(false);
    await settle(fixture);

    parent().click();
    await settle(fixture);

    expect(host.open()).toBe(true);
    expect(host.expanded()).toBe(true);
  });

  it('leaves a button without the model as a plain button', async () => {
    const { child } = await create();

    expect(child().hasAttribute('aria-expanded')).toBe(false);
  });
});
