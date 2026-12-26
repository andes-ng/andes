import { Component, signal, type TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readSource as readFileSync } from '../../testing/source-file';
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';

import { AndesForm } from './form';
import { AndesFormControl } from './form-control';
import { provideAndesFormErrorMessages } from './form-error-messages';
import { AndesFormError } from './form-error';
import { AndesFormField } from './form-field';
import type {
  AndesFormColumn,
  AndesFormErrorMessages,
  AndesFormLabelAlign,
  AndesFormLayout,
  AndesFormFeedbackIconContext,
  AndesFormRequiredMark,
  AndesFormRequiredMarkContext,
  AndesFormShowErrorsOn,
  AndesFormValidateStatus,
} from './form-field-tokens';
import { declaredValue, expectInherited } from '../../testing/computed-style';
import { must } from '../../testing/must';

/**
 * Coverage for the presentation features layered onto AndesFormField
 * (validateStatus, hasFeedback, help/extra, generated error messages, required mark, colon,
 * tooltip, layout/columns, noStyle, submit-reveals-errors). The original anatomy/a11y
 * contract stays covered, unchanged, in form-field.spec.ts.
 */

/**
 * jsdom reports zero geometry for every element, which CDK's overlay positioning (the label's
 * tooltip) cannot place; a nominal size is enough to let it attach. Says nothing about the
 * field itself.
 */
function withElementGeometry() {
  const descriptors = (['offsetWidth', 'offsetHeight'] as const).map(
    (prop) =>
      [
        prop,
        Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop),
      ] as const,
  );

  beforeAll(() => {
    for (const [prop] of descriptors) {
      Object.defineProperty(HTMLElement.prototype, prop, {
        configurable: true,
        get: () => 1,
      });
    }
  });

  afterAll(() => {
    for (const [prop, descriptor] of descriptors) {
      if (descriptor) {
        Object.defineProperty(HTMLElement.prototype, prop, descriptor);
      } else {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)[
          prop
        ];
      }
    }
  });

  afterEach(() => vi.useRealTimers());
}

/** The minimum every host needs; hosts add AndesForm/AndesFormError when they use them. */
const IMPORTS = [ReactiveFormsModule, AndesFormField, AndesFormControl];

@Component({
  imports: IMPORTS,
  template: `<andes-form-field
    [label]="label()"
    [validateStatus]="status()"
    [hasFeedback]="feedback()"
    [help]="help()"
    [extra]="extra()"
    [tooltip]="tooltip()"
    [required]="required()"
    [requiredMark]="requiredMark()"
    [errorMessages]="messages()"
  >
    <input andesFormControl [formControl]="control" />
  </andes-form-field>`,
})
class FieldHost {
  control = new FormControl('', {
    validators: [Validators.required, Validators.minLength(3)],
  });
  readonly label = signal<string | undefined>('Name');
  readonly status = signal<AndesFormValidateStatus | '' | undefined>(undefined);
  readonly feedback = signal(false);
  readonly help = signal<string | undefined>(undefined);
  readonly extra = signal<string | undefined>(undefined);
  readonly tooltip = signal<string | undefined>(undefined);
  readonly required = signal<boolean | undefined>(undefined);
  readonly requiredMark = signal<AndesFormRequiredMark | undefined>(undefined);
  readonly messages = signal<AndesFormErrorMessages | undefined>(undefined);
}

function setup(configure?: (host: FieldHost) => void) {
  const fixture = TestBed.createComponent(FieldHost);
  configure?.(fixture.componentInstance);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input') as HTMLInputElement;
  const root = () => el.querySelector('.andes-form-field') as HTMLElement;
  const help = () => el.querySelector('.andes-form-field__help');
  const feedback = () => el.querySelector('.andes-form-field__feedback');
  const blur = () => {
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  };
  const type = (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const update = (fn: (host: FieldHost) => void) => {
    fn(fixture.componentInstance);
    fixture.detectChanges();
  };
  return { fixture, el, input, root, help, feedback, blur, type, update };
}

describe('AndesFormField - presentation features', () => {
  describe('validateStatus', () => {
    it('reports no status on a pristine, untouched field even though it is invalid', () => {
      const { root } = setup();
      expect(root().getAttribute('data-status')).toBeNull();
    });

    it('derives error once touched, and success once valid', () => {
      const { root, blur, type } = setup();
      blur();
      expect(root().getAttribute('data-status')).toBe('error');
      type('Ada');
      expect(root().getAttribute('data-status')).toBe('success');
    });

    it('derives validating while an async validator is pending, and marks the input aria-busy', async () => {
      let resolve!: (errors: ValidationErrors | null) => void;
      const { root, input, type, fixture } = setup((host) => {
        host.control = new FormControl('', {
          asyncValidators: () =>
            new Promise<ValidationErrors | null>((r) => (resolve = r)),
        });
      });
      type('taken');
      expect(root().getAttribute('data-status')).toBe('validating');
      expect(input.getAttribute('aria-busy')).toBe('true');

      resolve({ taken: 'That name is taken.' });
      await Promise.resolve();
      fixture.detectChanges();
      expect(root().getAttribute('data-status')).toBe('error');
      expect(input.hasAttribute('aria-busy')).toBe(false);
    });

    it('lets a manual override win over the derived status', () => {
      const { root, blur, update } = setup();
      blur();
      update((h) => h.status.set('warning'));
      expect(root().getAttribute('data-status')).toBe('warning');
      expect(root().classList).not.toContain('andes-form-field--invalid');
    });

    it('drives the error class and aria-invalid from a manual "error" on a valid control', () => {
      const { root, input, update } = setup((host) => {
        host.control = new FormControl('fine');
      });
      update((h) => h.status.set('error'));
      expect(root().classList).toContain('andes-form-field--invalid');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('treats "" as an explicit "no status" even while invalid and touched', () => {
      const { root, input, blur, update } = setup();
      update((h) => h.status.set(''));
      blur();
      expect(root().getAttribute('data-status')).toBeNull();
      expect(input.hasAttribute('aria-invalid')).toBe(false);
    });

    it('reveals errors after the parent form is submitted, without touched/markAllAsTouched', () => {
      @Component({
        imports: IMPORTS,
        template: `<form [formGroup]="form">
          <andes-form-field>
            <input andesFormControl formControlName="name" />
          </andes-form-field>
        </form>`,
      })
      class SubmitHost {
        readonly form = new FormGroup({
          name: new FormControl('', Validators.required),
        });
      }
      const fixture = TestBed.createComponent(SubmitHost);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.andes-form-field__help')).toBeNull();

      el.querySelector('form')?.dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      expect(fixture.componentInstance.form.controls.name.touched).toBe(false);
      expect(
        el.querySelector('.andes-form-field__help')?.textContent,
      ).toContain('This field is required.');
    });
  });

  describe('hasFeedback', () => {
    it('draws nothing without hasFeedback, whatever the status', () => {
      const { feedback, blur } = setup();
      blur();
      expect(feedback()).toBeNull();
    });

    it('draws no icon before the user interacts', () => {
      const { feedback } = setup((h) => h.feedback.set(true));
      expect(feedback()).toBeNull();
    });

    it('draws an aria-hidden icon matching the status', () => {
      const { feedback, blur, type, update, root } = setup((h) =>
        h.feedback.set(true),
      );
      blur();
      // A lucide glyph per status, registered by the field itself: this test bed provides
      // no icons, so a drawn svg proves the registration is automatic.
      const icon = () => feedback()?.querySelector('ng-icon');
      expect(feedback()?.getAttribute('data-status')).toBe('error');
      expect(feedback()?.getAttribute('aria-hidden')).toBe('true');
      expect(icon()?.getAttribute('name')).toBe('lucideCircleX');
      expect(icon()?.querySelector('svg')).not.toBeNull();
      type('Ada');
      expect(feedback()?.getAttribute('data-status')).toBe('success');
      expect(icon()?.getAttribute('name')).toBe('lucideCircleCheck');
      update((h) => h.status.set('warning'));
      expect(feedback()?.getAttribute('data-status')).toBe('warning');
      expect(icon()?.getAttribute('name')).toBe('lucideCircleAlert');
      update((h) => h.status.set('validating'));
      expect(feedback()?.getAttribute('data-status')).toBe('validating');
      expect(icon()?.getAttribute('name')).toBe('lucideLoaderCircle');
      expect(icon()?.querySelector('svg')).not.toBeNull();
      expect(root().classList).toContain('andes-form-field--has-feedback');
    });

    it('sits inside the control slot so it can be positioned over the control', () => {
      const { feedback, blur } = setup((h) => h.feedback.set(true));
      blur();
      expect(feedback()?.parentElement?.classList).toContain(
        'andes-form-field__control',
      );
    });
  });

  describe('generated error messages', () => {
    it('renders the message for the actual validator error, announced and described', () => {
      const { help, input, blur } = setup();
      blur();
      expect(help()?.textContent?.trim()).toBe('This field is required.');
      expect(help()?.getAttribute('role')).toBe('alert');
      expect(input.getAttribute('aria-describedby')).toContain(
        help()?.id as string,
      );
    });

    it('interpolates the validator error object into the message', () => {
      const { help, type } = setup();
      type('Ad');
      expect(help()?.textContent?.trim()).toBe('Enter at least 3 characters.');
    });

    it('renders one line per failing validator', () => {
      const { help, type } = setup((h) => {
        h.control = new FormControl('', {
          validators: [Validators.minLength(5), Validators.pattern(/^\d+$/)],
        });
      });
      type('ab');
      expect(
        Array.from(
          help()?.querySelectorAll('.andes-form-field__help-item') ?? [],
        ).map((n) => n.textContent?.trim()),
      ).toEqual([
        'Enter at least 5 characters.',
        'The value does not match the expected format.',
      ]);
    });

    it('uses a field-level map, with {label} and function messages', () => {
      const { help, blur, type } = setup((h) =>
        h.messages.set({
          required: '{label} is required.',
          minlength: (error: { requiredLength: number }, ctx) =>
            `${ctx.label} needs ${error.requiredLength}+ chars (${ctx.key}).`,
        }),
      );
      blur();
      expect(help()?.textContent?.trim()).toBe('Name is required.');
      type('A');
      expect(help()?.textContent?.trim()).toBe(
        'Name needs 3+ chars (minlength).',
      );
    });

    it('falls back to a string error value, then to the "default" message', () => {
      const custom = (c: AbstractControl) =>
        c.value === 'x'
          ? { taken: 'Already taken.' }
          : c.value === 'y'
            ? { odd: true }
            : null;
      const { help, type } = setup((h) => {
        h.control = new FormControl('', { validators: custom });
      });
      type('x');
      expect(help()?.textContent?.trim()).toBe('Already taken.');
      type('y');
      expect(help()?.textContent?.trim()).toBe('This value is invalid.');
    });

    it('resolves field > form > provided > built-in', () => {
      @Component({
        imports: [...IMPORTS, AndesForm],
        template: `<div
          andesForm
          [errorMessages]="{ required: 'form', minlength: 'form' }"
        >
          <andes-form-field [errorMessages]="{ required: 'field' }">
            <input andesFormControl [formControl]="a" />
          </andes-form-field>
          <andes-form-field>
            <input andesFormControl [formControl]="b" />
          </andes-form-field>
          <andes-form-field>
            <input andesFormControl [formControl]="c" />
          </andes-form-field>
          <andes-form-field>
            <input andesFormControl [formControl]="d" />
          </andes-form-field>
        </div>`,
        providers: [
          provideAndesFormErrorMessages({
            minlength: 'provided',
            email: 'provided',
          }),
        ],
      })
      class PrecedenceHost {
        readonly a = new FormControl('', Validators.required);
        readonly b = new FormControl('', Validators.required);
        readonly c = new FormControl('x', Validators.email);
        readonly d = new FormControl('x', Validators.maxLength(0));
      }
      const fixture = TestBed.createComponent(PrecedenceHost);
      const host = fixture.componentInstance;
      [host.a, host.b, host.c, host.d].forEach((c) => c.markAsTouched());
      fixture.detectChanges();
      const texts = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll(
          '.andes-form-field__help',
        ),
      ).map((n) => n.textContent?.trim());
      expect(texts).toEqual([
        'field',
        'form',
        'provided',
        'Enter no more than 0 characters.',
      ]);
    });

    it('stays out of the way when an <andes-form-error> was authored', () => {
      @Component({
        imports: [...IMPORTS, AndesFormError],
        template: `<andes-form-field>
          <input andesFormControl [formControl]="c" />
          <andes-form-error>Custom.</andes-form-error>
        </andes-form-field>`,
      })
      class AuthoredErrorHost {
        readonly c = new FormControl('', Validators.required);
      }
      const fixture = TestBed.createComponent(AuthoredErrorHost);
      fixture.componentInstance.c.markAsTouched();
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.andes-form-error')?.textContent?.trim()).toBe(
        'Custom.',
      );
      expect(el.querySelector('.andes-form-field__help')).toBeNull();
    });
  });

  describe('help and extra', () => {
    it('tints warning help and its icon with the readable amber, not the 2.2:1 fill', () => {
      const { help, feedback, update } = setup((h) => {
        h.help.set('This name is unusual.');
        h.status.set('warning');
        h.feedback.set(true);
      });
      update(() => undefined);
      expect(getComputedStyle(help() as Element).color).toBe(
        'var(--andes-color-warning-text, var(--andes-color-warning-active))',
      );
      expect(getComputedStyle(feedback() as Element).color).toBe(
        'var(--andes-color-warning-active)',
      );
    });

    it('shows help in place of the generated messages, even before interaction', () => {
      const { help, blur, update } = setup((h) =>
        h.help.set('Pick something memorable.'),
      );
      expect(help()?.textContent?.trim()).toBe('Pick something memorable.');
      expect(help()?.getAttribute('role')).toBeNull();
      blur();
      expect(help()?.textContent?.trim()).toBe('Pick something memorable.');
      update((h) => h.help.set(''));
      expect(help()).toBeNull();
    });

    it('renders extra below, wired into aria-describedby after the help', () => {
      const { el, input, update } = setup((h) => h.help.set('Help.'));
      update((h) => h.extra.set('Extra.'));
      const extra = el.querySelector('.andes-form-field__extra') as HTMLElement;
      expect(extra.textContent?.trim()).toBe('Extra.');
      const ids = input.getAttribute('aria-describedby')?.split(' ');
      expect(ids).toEqual([
        el.querySelector('.andes-form-field__help')?.id,
        extra.id,
      ]);
    });

    it('hides the messages area entirely when there is nothing to show', () => {
      const { el, update } = setup();
      const messages = el.querySelector('.andes-form-field__messages');
      expect(messages?.classList).toContain(
        'andes-form-field__messages--empty',
      );
      update((h) => h.extra.set('Extra.'));
      expect(messages?.classList).not.toContain(
        'andes-form-field__messages--empty',
      );
    });
  });

  describe('label: required mark, optional mark, tooltip, label input', () => {
    withElementGeometry();

    const mark = (el: HTMLElement) =>
      el.querySelector('.andes-form-label__required');
    const optional = (el: HTMLElement) =>
      el.querySelector('.andes-form-label__optional');

    it('renders the label input as a real associated <label>', () => {
      const { el, input } = setup();
      const label = el.querySelector('label') as HTMLLabelElement;
      expect(label.textContent).toContain('Name');
      expect(label.htmlFor).toBe(input.id);
      expect(label.control).toBe(input);
    });

    it('auto-marks a Validators.required control with an aria-hidden asterisk', () => {
      const { el } = setup();
      expect(mark(el)?.textContent).toBe('*');
      expect(mark(el)?.getAttribute('aria-hidden')).toBe('true');
      expect(mark(el)?.closest('label')).not.toBeNull();
    });

    it('does not mark a non-required control, and follows validators changed at runtime', () => {
      const { el, fixture } = setup((h) => {
        h.control = new FormControl('');
      });
      expect(mark(el)).toBeNull();
      const control = fixture.componentInstance.control;
      control.addValidators(Validators.required);
      control.updateValueAndValidity();
      fixture.detectChanges();
      expect(mark(el)).not.toBeNull();
    });

    it('lets the required input force the mark off on a required control', () => {
      const { el, update } = setup((h) => h.required.set(false));
      expect(mark(el)).toBeNull();
      update((h) => h.required.set(undefined));
      expect(mark(el)).not.toBeNull();
    });

    it('lets the required input force the mark on for a control with no validator', () => {
      const { el } = setup((h) => {
        h.required.set(true);
        h.control = new FormControl('');
      });
      expect(mark(el)).not.toBeNull();
    });

    it('requiredMark=false hides it; "optional" marks only the non-required fields', () => {
      const { el, update } = setup((h) => h.requiredMark.set(false));
      expect(mark(el)).toBeNull();
      update((h) => h.requiredMark.set('optional'));
      expect(mark(el)).toBeNull();
      expect(optional(el)).toBeNull();
      update((h) => h.required.set(false));
      expect(optional(el)?.textContent?.trim()).toBe('(optional)');
    });

    it('marks a template-driven field from its native required attribute', () => {
      @Component({
        imports: [FormsModule, AndesFormField, AndesFormControl],
        template: `<andes-form-field label="Nick">
          <input andesFormControl name="nick" required [(ngModel)]="nick" />
        </andes-form-field>`,
      })
      class TemplateDrivenHost {
        nick = '';
      }
      const fixture = TestBed.createComponent(TemplateDrivenHost);
      fixture.detectChanges();
      expect(mark(fixture.nativeElement)).not.toBeNull();
    });

    it('renders a question-circle trigger OUTSIDE the <label>, named by tooltipLabel', () => {
      const { el } = setup((h) => h.tooltip.set('Your legal name.'));
      const trigger = el.querySelector(
        '.andes-form-label__tooltip-trigger',
      ) as HTMLButtonElement;
      expect(trigger.closest('label')).toBeNull();
      expect(trigger.type).toBe('button');
      expect(trigger.getAttribute('aria-label')).toBe('More information');
      // The icon is drawn, not typed: lucide's 14px question-circle, hidden from AT.
      const icon = trigger.querySelector('ng-icon');
      expect(icon?.getAttribute('name')).toBe('lucideCircleQuestionMark');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.querySelectorAll('svg circle')).toHaveLength(1);
      // The library's tooltip renders nothing until it opens.
      expect(document.querySelector('.andes-tooltip')).toBeNull();
      // A native button would otherwise fall back to the UA font.
      // `inherit` computes to the parent's font, which a native button would not get on its own,
      // so also assert the declaration the stylesheet makes.
      expectInherited(trigger, ['font-family']);
      expect(
        declaredValue(
          readFileSync('packages/ui/src/lib/form-field/form-field.css', 'utf8'),
          '.andes-form-label__tooltip-trigger',
          'font-family',
        ),
      ).toBe('inherit');
    });

    it('shows the library tooltip - dark, above the button - on focus and hover, described by it', () => {
      vi.useFakeTimers();
      const { el, fixture } = setup((h) => h.tooltip.set('Tip.'));
      const trigger = el.querySelector(
        '.andes-form-label__tooltip-trigger',
      ) as HTMLButtonElement;
      const tip = () => document.querySelector('.andes-tooltip');
      const settle = (ms: number) => {
        vi.advanceTimersByTime(ms);
        fixture.detectChanges();
      };

      trigger.dispatchEvent(new FocusEvent('focus'));
      settle(100);
      expect(tip()?.textContent?.trim()).toBe('Tip.');
      expect(tip()?.classList).toContain('andes-tooltip--inverse');
      expect(tip()?.getAttribute('data-side')).toBe('top');
      expect(tip()?.querySelector('.andes-tooltip__arrow')).toBeTruthy();
      expect(tip()?.getAttribute('role')).toBe('tooltip');
      expect(trigger.getAttribute('aria-describedby')).toBe(tip()?.id);

      trigger.dispatchEvent(new FocusEvent('blur'));
      settle(0);
      expect(tip()).toBeNull();

      trigger.dispatchEvent(
        new PointerEvent('pointerenter', { pointerType: 'mouse' }),
      );
      settle(100);
      expect(tip()).toBeTruthy();
    });

    it('closes the tooltip with Escape', () => {
      vi.useFakeTimers();
      const { el, fixture } = setup((h) => h.tooltip.set('Tip.'));
      const trigger = el.querySelector(
        '.andes-form-label__tooltip-trigger',
      ) as HTMLButtonElement;
      trigger.dispatchEvent(new FocusEvent('focus'));
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      expect(document.querySelector('.andes-tooltip')).toBeTruthy();

      document.body.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          keyCode: 27,
          bubbles: true,
          cancelable: true,
        }),
      );
      fixture.detectChanges();
      expect(document.querySelector('.andes-tooltip')).toBeNull();
    });
  });

  describe('layout, columns and colon', () => {
    @Component({
      imports: [...IMPORTS, AndesForm],
      template: `<form
        andesForm
        [layout]="layout()"
        [labelCol]="labelCol()"
        [wrapperCol]="wrapperCol()"
        [labelAlign]="labelAlign()"
        [labelWrap]="labelWrap()"
        [colon]="colon()"
      >
        <andes-form-field
          label="Email"
          [layout]="fieldLayout()"
          [colon]="fieldColon()"
        >
          <input andesFormControl [formControl]="c" />
        </andes-form-field>
        <andes-form-field>
          <button type="submit">Save</button>
        </andes-form-field>
      </form>`,
    })
    class LayoutHost {
      readonly c = new FormControl('');
      readonly layout = signal<AndesFormLayout>('horizontal');
      readonly fieldLayout = signal<AndesFormLayout | undefined>(undefined);
      readonly labelCol = signal<AndesFormColumn | undefined>(undefined);
      readonly wrapperCol = signal<AndesFormColumn | undefined>(undefined);
      readonly labelAlign = signal<AndesFormLabelAlign>('right');
      readonly labelWrap = signal(false);
      readonly colon = signal(true);
      readonly fieldColon = signal<boolean | undefined>(undefined);
    }

    function layoutSetup() {
      const fixture = TestBed.createComponent(LayoutHost);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const fields = () =>
        Array.from(el.querySelectorAll<HTMLElement>('.andes-form-field'));
      const update = (fn: (h: LayoutHost) => void) => {
        fn(fixture.componentInstance);
        fixture.detectChanges();
      };
      const colon = () => el.querySelector('.andes-form-label__colon');
      return { el, fields, update, colon };
    }

    it('lays a horizontal field out as a two-column grid, label one third by default', () => {
      const { fields } = layoutSetup();
      const fieldItems = fields();
      const field = must(fieldItems[0], 'field');
      expect(field.classList).toContain('andes-form-field--horizontal');
      expect(field.style.gridTemplateColumns).toBe('33.3333% minmax(0, 1fr)');
      expect(getComputedStyle(field).display).toBe('grid');
    });

    it('sizes the columns from labelCol/wrapperCol spans (of 24) or CSS lengths', () => {
      const { fields, update } = layoutSetup();
      update((h) => {
        h.labelCol.set(6);
        h.wrapperCol.set(12);
      });
      expect(must(fields()[0], 'fields()[0]').style.gridTemplateColumns).toBe(
        '25% 50%',
      );
      update((h) => {
        h.labelCol.set('10rem');
        h.wrapperCol.set(undefined);
      });
      expect(must(fields()[0], 'fields()[0]').style.gridTemplateColumns).toBe(
        '10rem minmax(0, 1fr)',
      );
    });

    it('keeps the empty label column on a label-less horizontal field (submit row alignment)', () => {
      const { fields } = layoutSetup();
      const tail = must(fields()[1], 'fields()[1]');
      expect(tail.classList).toContain('andes-form-field--no-label');
      expect(
        getComputedStyle(
          tail.querySelector('.andes-form-field__label') as HTMLElement,
        ).display,
      ).not.toBe('none');
    });

    it('reflects labelAlign and labelWrap as classes', () => {
      const { fields, update } = layoutSetup();
      expect(must(fields()[0], 'fields()[0]').classList).not.toContain(
        'andes-form-field--label-left',
      );
      update((h) => {
        h.labelAlign.set('left');
        h.labelWrap.set(true);
      });
      expect(must(fields()[0], 'fields()[0]').classList).toContain(
        'andes-form-field--label-left',
      );
      expect(must(fields()[0], 'fields()[0]').classList).toContain(
        'andes-form-field--label-wrap',
      );
    });

    it('shows the colon in horizontal layout only, and honours colon=false at either level', () => {
      const { colon, update } = layoutSetup();
      expect(colon()?.getAttribute('aria-hidden')).toBe('true');
      expect(colon()?.closest('label')).toBeNull();
      update((h) => h.colon.set(false));
      expect(colon()).toBeNull();
      update((h) => h.fieldColon.set(true));
      expect(colon()).not.toBeNull();
      update((h) => h.layout.set('vertical'));
      expect(colon()).toBeNull();
    });

    it('lets a field override the form layout, and drops the inline grid style off-horizontal', () => {
      const { fields, update } = layoutSetup();
      update((h) => h.fieldLayout.set('vertical'));
      expect(must(fields()[0], 'fields()[0]').classList).toContain(
        'andes-form-field--vertical',
      );
      expect(must(fields()[0], 'fields()[0]').style.gridTemplateColumns).toBe(
        '',
      );
      expect(must(fields()[1], 'fields()[1]').classList).toContain(
        'andes-form-field--horizontal',
      );
    });

    it('supports inline layout on both the form and its fields', () => {
      const { el, fields, update } = layoutSetup();
      update((h) => h.layout.set('inline'));
      expect(el.querySelector('form')?.classList).toContain(
        'andes-form--inline',
      );
      expect(must(fields()[0], 'fields()[0]').classList).toContain(
        'andes-form-field--inline',
      );
    });

    it('defaults to the pre-existing vertical stack with no andesForm at all', () => {
      const { root, el } = setup();
      expect(root().classList).toContain('andes-form-field--vertical');
      expect(getComputedStyle(root()).flexDirection).toBe('column');
      expect(el.querySelector('.andes-form-label__colon')).toBeNull();
    });
  });

  describe('noStyle', () => {
    @Component({
      imports: IMPORTS,
      template: `<andes-form-field label="Phone">
        <andes-form-field noStyle>
          <input class="prefix" andesFormControl [formControl]="prefix" />
        </andes-form-field>
        <andes-form-field noStyle>
          <input class="number" andesFormControl [formControl]="number" />
        </andes-form-field>
      </andes-form-field>`,
    })
    class NoStyleHost {
      readonly prefix = new FormControl('', Validators.required);
      readonly number = new FormControl('', Validators.minLength(6));
    }

    function noStyleSetup() {
      const fixture = TestBed.createComponent(NoStyleHost);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const fields = Array.from(
        el.querySelectorAll<HTMLElement>('.andes-form-field'),
      );
      const parent = must(fields[0], 'the parent field');
      const first = must(fields[1], 'the first child field');
      const second = must(fields[2], 'the second child field');
      return { fixture, el, parent, first, second };
    }

    it('renders the children chrome-free (display: contents, no label/messages)', () => {
      const { first } = noStyleSetup();
      expect(first.classList).toContain('andes-form-field--no-style');
      expect(getComputedStyle(first).display).toBe('contents');
      expect(
        getComputedStyle(
          first.querySelector('.andes-form-field__messages') as HTMLElement,
        ).display,
      ).toBe('none');
    });

    it('surfaces every child`s status and messages on the parent field', () => {
      const { fixture, el, parent } = noStyleSetup();
      const host = fixture.componentInstance;
      host.number.setValue('12');
      host.number.markAsTouched();
      fixture.detectChanges();
      expect(parent.getAttribute('data-status')).toBe('error');
      expect(
        Array.from(
          parent.querySelectorAll(
            ':scope > .andes-form-field__messages .andes-form-field__help-item',
          ),
        ).map((n) => n.textContent?.trim()),
      ).toEqual(['Enter at least 6 characters.']);

      host.prefix.markAsTouched();
      fixture.detectChanges();
      expect(
        parent.querySelectorAll(
          ':scope > .andes-form-field__messages .andes-form-field__help-item',
        ).length,
      ).toBe(2);

      host.prefix.setValue('+51');
      host.number.setValue('987654');
      fixture.detectChanges();
      expect(parent.getAttribute('data-status')).toBe('success');
      expect(el.querySelector('.andes-form-field__help')).toBeNull();
    });

    it('describes each child control by the parent`s messages', () => {
      const { fixture, el, parent } = noStyleSetup();
      fixture.componentInstance.number.setValue('1');
      fixture.componentInstance.number.markAsTouched();
      fixture.detectChanges();
      const helpId = parent.querySelector(
        ':scope > .andes-form-field__messages > .andes-form-field__help',
      )?.id;
      expect(helpId).toBeTruthy();
      expect(
        el.querySelector('.number')?.getAttribute('aria-describedby'),
      ).toBe(helpId);
      expect(
        el.querySelector('.prefix')?.getAttribute('aria-describedby'),
      ).toBe(helpId);
    });

    it('keeps aria-invalid on the child control that is actually invalid', () => {
      const { fixture, el } = noStyleSetup();
      fixture.componentInstance.number.markAsTouched();
      fixture.componentInstance.number.setValue('1');
      fixture.detectChanges();
      expect(el.querySelector('.number')?.getAttribute('aria-invalid')).toBe(
        'true',
      );
      expect(el.querySelector('.prefix')?.hasAttribute('aria-invalid')).toBe(
        false,
      );
    });
  });
});

describe('AndesFormField - display timing, warnings and templates', () => {
  describe('showErrorsOn', () => {
    @Component({
      imports: [...IMPORTS, AndesForm],
      template: `<form andesForm [formGroup]="form" [showErrorsOn]="formGate()">
        <andes-form-field label="Name" [showErrorsOn]="fieldGate()">
          <input andesFormControl formControlName="name" />
        </andes-form-field>
      </form>`,
    })
    class GateHost {
      readonly form = new FormGroup({
        name: new FormControl('', [
          Validators.required,
          Validators.minLength(3),
        ]),
      });
      readonly formGate = signal<AndesFormShowErrorsOn>('interacted');
      readonly fieldGate = signal<AndesFormShowErrorsOn | undefined>(undefined);
    }

    function gateSetup(configure?: (host: GateHost) => void) {
      const fixture = TestBed.createComponent(GateHost);
      configure?.(fixture.componentInstance);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const input = el.querySelector('input') as HTMLInputElement;
      const status = () =>
        el.querySelector('.andes-form-field')?.getAttribute('data-status') ??
        null;
      const type = (value: string) => {
        input.value = value;
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();
      };
      const blur = () => {
        input.dispatchEvent(new Event('blur'));
        fixture.detectChanges();
      };
      const submit = () => {
        el.querySelector('form')?.dispatchEvent(new Event('submit'));
        fixture.detectChanges();
      };
      return { fixture, input, status, type, blur, submit };
    }

    it('"touched" waits for blur even after typing', () => {
      const { status, type, blur } = gateSetup((h) =>
        h.formGate.set('touched'),
      );
      type('a');
      expect(status()).toBeNull();
      blur();
      expect(status()).toBe('error');
    });

    it('"dirty" shows the status while typing, before any blur', () => {
      const { status, type } = gateSetup((h) => h.formGate.set('dirty'));
      type('a');
      expect(status()).toBe('error');
    });

    it('"submitted" ignores interaction until the form is submitted', () => {
      const { status, type, blur, submit } = gateSetup((h) =>
        h.formGate.set('submitted'),
      );
      type('a');
      blur();
      expect(status()).toBeNull();
      submit();
      expect(status()).toBe('error');
    });

    it('"always" shows the status on a pristine control, aria-invalid included', () => {
      const { status, input } = gateSetup((h) => h.formGate.set('always'));
      expect(status()).toBe('error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('a field-level gate overrides the form`s', () => {
      const { status } = gateSetup((h) => {
        h.formGate.set('submitted');
        h.fieldGate.set('always');
      });
      expect(status()).toBe('error');
    });
  });

  describe('warningValidators', () => {
    const lowPrice = (control: AbstractControl): ValidationErrors | null =>
      Number(control.value) < 10
        ? { lowPrice: 'Below the usual price.' }
        : null;

    @Component({
      imports: IMPORTS,
      template: `<andes-form-field
        label="Price"
        hasFeedback
        [warningValidators]="warnings"
        [errorMessages]="{ lowPrice: 'Lower than {label} usually is.' }"
      >
        <input andesFormControl [formControl]="price" />
      </andes-form-field>`,
    })
    class WarningHost {
      readonly price = new FormControl('', Validators.required);
      readonly warnings = [lowPrice];
    }

    function warningSetup() {
      const fixture = TestBed.createComponent(WarningHost);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const input = el.querySelector('input') as HTMLInputElement;
      const type = (value: string) => {
        input.value = value;
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();
      };
      const root = () => el.querySelector('.andes-form-field') as HTMLElement;
      const help = () => el.querySelector('.andes-form-field__help');
      return { fixture, el, input, type, root, help };
    }

    it('puts the field in warning with a message, without invalidating the control', () => {
      const { fixture, type, root, help, el } = warningSetup();
      type('5');
      expect(fixture.componentInstance.price.valid).toBe(true);
      expect(root().getAttribute('data-status')).toBe('warning');
      expect(help()?.textContent?.trim()).toBe('Lower than Price usually is.');
      expect(help()?.getAttribute('role')).toBe('status');
      expect(
        el
          .querySelector('.andes-form-field__feedback')
          ?.getAttribute('data-status'),
      ).toBe('warning');
      expect(el.querySelector('input')?.hasAttribute('aria-invalid')).toBe(
        false,
      );
    });

    it('lets a real error win, and clears once the value is fine', () => {
      const { type, root, help } = warningSetup();
      type('');
      expect(root().getAttribute('data-status')).toBe('error');
      expect(help()?.getAttribute('role')).toBe('alert');
      type('25');
      expect(root().getAttribute('data-status')).toBe('success');
      expect(help()).toBeNull();
    });
  });

  it('hidden hides the field but keeps its control registered', () => {
    @Component({
      imports: IMPORTS,
      template: `<andes-form-field label="Id" hidden>
        <input andesFormControl [formControl]="id" />
      </andes-form-field>`,
    })
    class HiddenHost {
      readonly id = new FormControl('', Validators.required);
    }
    const fixture = TestBed.createComponent(HiddenHost);
    fixture.detectChanges();
    const host = (fixture.nativeElement as HTMLElement).querySelector(
      'andes-form-field',
    ) as HTMLElement;
    expect(host.hidden).toBe(true);
    expect(getComputedStyle(host).display).toBe('none');
    fixture.componentInstance.id.markAsTouched();
    fixture.detectChanges();
    expect(
      host.querySelector('.andes-form-field')?.getAttribute('data-status'),
    ).toBe('error');
  });

  it('reflects the control path as data-path', () => {
    @Component({
      imports: IMPORTS,
      template: `<div [formGroup]="form">
        <div formGroupName="address">
          <andes-form-field label="City">
            <input andesFormControl formControlName="city" />
          </andes-form-field>
        </div>
        <andes-form-field label="Loose">
          <input andesFormControl [formControl]="loose" />
        </andes-form-field>
      </div>`,
    })
    class PathHost {
      readonly form = new FormGroup({
        address: new FormGroup({ city: new FormControl('') }),
      });
      readonly loose = new FormControl('');
    }
    const fixture = TestBed.createComponent(PathHost);
    fixture.detectChanges();
    const cityItems = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.andes-form-field',
      ),
    );
    const city = must(cityItems[0], 'city');
    const loose = must(cityItems[1], 'loose');
    expect(city.getAttribute('data-path')).toBe('address.city');
    expect(loose.hasAttribute('data-path')).toBe(false);
  });

  describe('templates', () => {
    withElementGeometry();

    @Component({
      imports: [...IMPORTS, AndesForm],
      template: `<ng-template #mark let-required>
          <span class="custom-mark">{{ required ? 'req' : 'opt' }}</span>
        </ng-template>
        <ng-template #icons let-status>
          <span class="custom-icon">{{ status }}</span>
        </ng-template>
        <ng-template #tip
          ><strong class="rich-tip">Rich</strong> hint</ng-template
        >
        <form
          andesForm
          [requiredMark]="markTemplate()"
          [feedbackIcons]="iconTemplate()"
        >
          <andes-form-field label="Name" hasFeedback [tooltip]="tipTemplate()">
            <input class="name" andesFormControl [formControl]="name" />
          </andes-form-field>
          <andes-form-field label="Nick">
            <input class="nick" andesFormControl [formControl]="nick" />
          </andes-form-field>
        </form>`,
    })
    class TemplateHost {
      readonly name = new FormControl('', Validators.required);
      readonly nick = new FormControl('');
      readonly markTemplate =
        viewChild.required<TemplateRef<AndesFormRequiredMarkContext>>('mark');
      readonly iconTemplate =
        viewChild.required<TemplateRef<AndesFormFeedbackIconContext>>('icons');
      readonly tipTemplate = viewChild.required<TemplateRef<void>>('tip');
    }

    function templateSetup() {
      const fixture = TestBed.createComponent(TemplateHost);
      fixture.detectChanges();
      fixture.detectChanges();
      return { fixture, el: fixture.nativeElement as HTMLElement };
    }

    it('renders a requiredMark template inside every label, with the required flag', () => {
      const { el } = templateSetup();
      const marks = Array.from(el.querySelectorAll('label .custom-mark')).map(
        (n) => n.textContent?.trim(),
      );
      expect(marks).toEqual(['req', 'opt']);
      expect(el.querySelector('.andes-form-label__required')).toBeNull();
    });

    it('renders feedbackIcons with the current status instead of the built-in icons', () => {
      const { fixture, el } = templateSetup();
      fixture.componentInstance.name.markAsTouched();
      fixture.detectChanges();
      const feedback = el.querySelector('.andes-form-field__feedback');
      expect(feedback?.querySelector('.custom-icon')?.textContent).toBe(
        'error',
      );
      expect(feedback?.querySelector('ng-icon')).toBeNull();
    });

    it('renders a tooltip template in the bubble', () => {
      vi.useFakeTimers();
      const { el, fixture } = templateSetup();
      el.querySelector('.andes-form-label__tooltip-trigger')?.dispatchEvent(
        new FocusEvent('focus'),
      );
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      const bubble = document.querySelector('.andes-tooltip');
      expect(bubble?.querySelector('.rich-tip')?.textContent).toBe('Rich');
    });
  });
});
