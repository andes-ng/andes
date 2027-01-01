import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  andesSwipeSettle,
  AndesSwipeDismissPrimitive,
} from './swipe-dismiss-primitive';

describe('andesSwipeSettle', () => {
  const base = { size: 400, rests: [0], canDismiss: true };

  it('returns to rest after a short slow drag', () => {
    expect(andesSwipeSettle({ ...base, offset: 80, velocity: 0 })).toBe(0);
  });

  it('dismisses past half of what is visible', () => {
    expect(andesSwipeSettle({ ...base, offset: 250, velocity: 0 })).toBe(
      'dismiss',
    );
  });

  it('dismisses on a fast flick over a short distance', () => {
    expect(andesSwipeSettle({ ...base, offset: 40, velocity: 1.2 })).toBe(
      'dismiss',
    );
  });

  it('never dismisses when it is not allowed to', () => {
    expect(
      andesSwipeSettle({
        ...base,
        canDismiss: false,
        offset: 390,
        velocity: 2,
      }),
    ).toBe(0);
  });

  it('settles on the nearest rest in the direction of travel', () => {
    const rests = [0, 200];

    expect(andesSwipeSettle({ ...base, rests, offset: 130, velocity: 0 })).toBe(
      200,
    );
    expect(
      andesSwipeSettle({ ...base, rests, offset: 130, velocity: -0.8 }),
    ).toBe(0);
  });
});

@Component({
  imports: [AndesSwipeDismissPrimitive],
  template: `
    <div
      id="panel"
      andesSwipeDismiss
      swipeDragFrom="#handle, .grip"
      [swipeEnabled]="enabled()"
      (swipeDismissed)="dismissed = dismissed + 1"
    >
      <div id="handle"><button type="button" id="action">Act</button></div>
      <div id="body">Body</div>
      <button type="button" class="grip" id="grip">Grip</button>
    </div>
  `,
})
class HostComponent {
  readonly enabled = signal(true);
  dismissed = 0;
}

describe('AndesSwipeDismissPrimitive', () => {
  function create() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const el = (id: string) => root.querySelector(`#${id}`) as HTMLElement;
    Object.defineProperty(el('panel'), 'offsetHeight', { value: 400 });
    const fire = (target: HTMLElement, type: string, y: number, at: number) => {
      const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientY: y,
      });
      Object.defineProperties(event, {
        pointerId: { value: 1 },
        timeStamp: { value: at },
      });
      target.dispatchEvent(event);
    };
    const drag = (from: string, distance: number) => {
      fire(el(from), 'pointerdown', 0, 0);
      fire(el('panel'), 'pointermove', distance, 1000);
      fire(el('panel'), 'pointerup', distance, 2000);
    };
    return { fixture, el, fire, drag, host: fixture.componentInstance };
  }

  it('asks to be dismissed when dragged far enough from the handle', () => {
    const { drag, host } = create();

    drag('handle', 300);

    expect(host.dismissed).toBe(1);
  });

  it('follows the pointer while it is down', () => {
    const { el, fire } = create();

    fire(el('handle'), 'pointerdown', 0, 0);
    fire(el('panel'), 'pointermove', 90, 100);

    expect(el('panel').hasAttribute('data-swiping')).toBe(true);
    expect(el('panel').style.getPropertyValue('translate')).toBe('0 90px');
  });

  it('drags by a handle that is itself a button', () => {
    const { drag, host } = create();

    drag('grip', 300);

    expect(host.dismissed).toBe(1);
  });

  it('ignores a drag that starts outside the handle', () => {
    const { drag, host } = create();

    drag('body', 300);

    expect(host.dismissed).toBe(0);
  });

  it('ignores a drag that starts on a control', () => {
    const { drag, host } = create();

    drag('action', 300);

    expect(host.dismissed).toBe(0);
  });

  it('ignores drags while disabled', () => {
    const { drag, host, fixture } = create();
    host.enabled.set(false);
    fixture.detectChanges();

    drag('handle', 300);

    expect(host.dismissed).toBe(0);
  });
});
