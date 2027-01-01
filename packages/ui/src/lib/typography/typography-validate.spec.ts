import { Component, ErrorHandler, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AndesText } from './text';
import { AndesTypographyEditConfig } from './typography-types';

/** A check whose answer the test gives when it wants to. */
class Answer {
  readonly asked: string[] = [];
  private resolvers: ((value: string | null) => void)[] = [];
  private rejecters: ((error: unknown) => void)[] = [];

  readonly validate = (value: string): Promise<string | null> => {
    this.asked.push(value);
    return new Promise((resolve, reject) => {
      this.resolvers.push(resolve);
      this.rejecters.push(reject);
    });
  };

  resolve(value: string | null, at = this.resolvers.length - 1): void {
    this.resolvers[at]?.(value);
  }

  reject(error: unknown): void {
    this.rejecters.at(-1)?.(error);
  }
}

@Component({
  imports: [AndesText],
  template: `<andes-text
    [editable]="editable()"
    [(editing)]="editing"
    [(text)]="value"
    (save)="saved.push($event)"
    (editCancel)="cancelled = cancelled + 1"
    >Draft</andes-text
  >`,
})
class HostComponent {
  readonly editable = signal<AndesTypographyEditConfig>({});
  readonly editing = signal(false);
  readonly value = signal<string | undefined>(undefined);
  readonly saved: string[] = [];
  cancelled = 0;
}

const required = (value: string) => (value.trim() ? null : 'Write a name');

function setup(config: AndesTypographyEditConfig) {
  const errors: unknown[] = [];
  TestBed.configureTestingModule({
    providers: [
      {
        provide: ErrorHandler,
        useValue: { handleError: (error: unknown) => errors.push(error) },
      },
    ],
  });
  const fixture = TestBed.createComponent(HostComponent);
  const host = fixture.componentInstance;
  host.editable.set(config);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const field = () => el.querySelector('textarea') as HTMLTextAreaElement;
  return {
    fixture,
    host,
    el,
    errors,
    field,
    alert: () => el.querySelector('[role="alert"]')?.textContent?.trim() ?? '',
    status: () => el.querySelector('[role="status"]')?.textContent?.trim(),
    async open() {
      (el.querySelector('.andes-typography__edit') as HTMLElement).click();
      await settle(fixture);
    },
    async type(value: string) {
      field().value = value;
      field().dispatchEvent(new Event('input'));
      await settle(fixture);
    },
    async press(key: string) {
      field().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
      await settle(fixture);
    },
    async leave() {
      field().dispatchEvent(new FocusEvent('blur'));
      await settle(fixture);
    },
  };
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('typography validation before saving', () => {
  describe('with an answer at once', () => {
    it('keeps the editor open with the reason tied to the field, and saves nothing', async () => {
      const view = setup({ validate: required });
      await view.open();
      await view.type('  ');
      await view.press('Enter');

      expect(view.host.saved).toEqual([]);
      expect(view.host.value()).toBeUndefined();
      expect(view.alert()).toBe('Write a name');
      expect(view.field().getAttribute('aria-invalid')).toBe('true');
      expect(view.field().getAttribute('aria-describedby')).toBe(
        view.el.querySelector('[role="alert"]')?.id,
      );
    });

    it('does not save an invalid value when the field is left', async () => {
      const view = setup({ validate: required });
      await view.open();
      await view.type('');
      await view.leave();

      expect(view.host.saved).toEqual([]);
      expect(view.field()).toBeTruthy();
      expect(view.alert()).toBe('Write a name');
    });

    it('drops the reason on the next keystroke and saves a valid value', async () => {
      const view = setup({ validate: required });
      await view.open();
      await view.type('');
      await view.press('Enter');
      await view.type('Final');

      expect(view.alert()).toBe('');
      expect(view.field().getAttribute('aria-invalid')).toBeNull();

      await view.press('Enter');
      expect(view.host.saved).toEqual(['Final']);
      expect(view.host.value()).toBe('Final');
    });

    it('cancels out of an invalid draft with Escape', async () => {
      const view = setup({ validate: required });
      await view.open();
      await view.type('');
      await view.press('Enter');
      await view.press('Escape');

      expect(view.field()).toBeNull();
      expect(view.host.cancelled).toBe(1);
      expect(view.alert()).toBe('');
    });

    it('does not ask about a value nobody changed', async () => {
      const view = setup({ validate: () => 'Taken' });
      await view.open();
      await view.press('Enter');

      expect(view.field()).toBeNull();
      expect(view.host.saved).toEqual(['Draft']);
    });
  });

  describe('with an answer later', () => {
    it('waits with a read-only, busy field and saves once the value passes', async () => {
      const answer = new Answer();
      const view = setup({
        validate: answer.validate,
        validatingLabel: 'Checking the name',
      });
      await view.open();
      await view.type('Final');
      await view.press('Enter');

      expect(view.field().readOnly).toBe(true);
      expect(view.field().getAttribute('aria-busy')).toBe('true');
      expect(view.status()).toBe('Checking the name');
      expect(view.host.saved).toEqual([]);

      await view.press('Enter');
      await view.leave();
      expect(answer.asked).toEqual(['Final']);

      answer.resolve(null);
      await settle(view.fixture);
      expect(view.field()).toBeNull();
      expect(view.host.saved).toEqual(['Final']);
    });

    it('shows the reason of a refusal and lets the draft be fixed', async () => {
      const answer = new Answer();
      const view = setup({ validate: answer.validate });
      await view.open();
      await view.type('Final');
      await view.press('Enter');
      answer.resolve('That name is taken');
      await settle(view.fixture);

      expect(view.alert()).toBe('That name is taken');
      expect(view.field().readOnly).toBe(false);
      expect(view.host.saved).toEqual([]);
    });

    it('cancels while waiting and ignores the late answer', async () => {
      const answer = new Answer();
      const view = setup({ validate: answer.validate });
      await view.open();
      await view.type('Final');
      await view.press('Enter');
      await view.press('Escape');

      expect(view.field()).toBeNull();
      answer.resolve(null);
      await settle(view.fixture);
      expect(view.host.saved).toEqual([]);
      expect(view.host.value()).toBeUndefined();
      expect(view.host.cancelled).toBe(1);
    });

    it('ignores the answer to an editor that was closed from outside and opened again', async () => {
      const answer = new Answer();
      const view = setup({ validate: answer.validate });
      await view.open();
      await view.type('Final');
      await view.press('Enter');
      view.host.editing.set(false);
      await settle(view.fixture);
      await view.open();

      answer.resolve(null);
      await settle(view.fixture);
      expect(view.field()).toBeTruthy();
      expect(view.field().readOnly).toBe(false);
      expect(view.host.saved).toEqual([]);
    });

    it('says it could not validate when the check fails, and reports the failure', async () => {
      const answer = new Answer();
      const view = setup({
        validate: answer.validate,
        validationFailedLabel: 'No answer from the server',
      });
      await view.open();
      await view.type('Final');
      await view.press('Enter');
      const failure = new Error('offline');
      answer.reject(failure);
      await settle(view.fixture);

      expect(view.alert()).toBe('No answer from the server');
      expect(view.host.saved).toEqual([]);
      expect(view.errors).toEqual([failure]);
    });
  });
});
