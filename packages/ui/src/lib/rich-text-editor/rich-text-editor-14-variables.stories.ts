import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CONTRACT_HTML,
  INVOICE_HTML,
  OTHER_CUSTOMER,
  RESET_HTML,
  SAMPLE_VARIABLES,
} from '../../testing/rich-text-document-kit';
import {
  about,
  shared,
  withDescription,
  withRichTextKit,
} from '../../testing/rich-text-story-kit';
import { AndesRichTextEditor } from './rich-text-editor';
import {
  andesTemplateSampleData,
  type AndesTemplateIssue,
} from './rich-text-template';

/* Variables (merge fields): chips, the picker, typed tokens, formats, fallbacks, logic and checks. */

const meta: Meta<AndesRichTextEditor> = {
  title: 'Data Entry/Rich Text Editor/Variables',
  component: AndesRichTextEditor,
  decorators: [withDescription, withRichTextKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesRichTextEditor>;

/** Chips and the picker. */
export const VariableChips: Story = {
  name: 'Variable chips and picker',
  parameters: about(
    'Variables show as quiet chips with their label, the toolbar picker lists the catalogue by group with a search, and typing two opening braces opens the same list at the caret, filtered as you type.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(RESET_HTML),
      used: signal<readonly string[]>([]),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Password reset" [variables]="catalogue" [images]="true" [(value)]="doc" (usedVariables)="used.set($event)" minHeight="14rem" />
        <div [style]="row">
          <span [style]="muted">Used:</span>
          @for (path of used(); track path) { <andes-tag>{{ path }}</andes-tag> }
        </div>
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** Formats and fallbacks. */
export const VariableFormats: Story = {
  name: 'Formats and fallbacks',
  parameters: about(
    'Clicking a chip opens its form: a format suited to its type (date, currency, number, uppercase...), the format option, a fallback for missing values, or removing it; a required variable without a fallback is flagged.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(INVOICE_HTML),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Invoice" [variables]="catalogue" [tables]="true" [(value)]="doc" minHeight="16rem" />
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** Names or values. */
export const VariableValues: Story = {
  name: 'Names or sample values',
  parameters: about(
    'The sample values switch shows each chip as its value in the preview data, formatted, so the author reads the text as a customer will.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(RESET_HTML),
      display: signal<'name' | 'value'>('value'),
    },
    template: `
      <div [style]="column">
        <div [style]="row">
          <andes-switch [checked]="display() === 'value'" (checkedChange)="display.set($event ? 'value' : 'name')" aria-label="Sample values" />
          <span [style]="text">Show sample values</span>
        </div>
        <andes-rich-text-editor aria-label="Reset email" [variables]="catalogue" [images]="true" [(variableDisplay)]="display" [(value)]="doc" minHeight="12rem" />
      </div>`,
  }),
};

/** Conditions and loops. */
export const VariableLogic: Story = {
  name: 'Conditions and repeated rows',
  parameters: about(
    'The logic menu wraps the selected blocks in a condition, an otherwise part or a loop, shown as labelled strips that open a form when clicked, and the table bar repeats a row once per list item.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(CONTRACT_HTML),
    },
    template: `
      <div [style]="wide">
        <andes-rich-text-editor aria-label="Contract" mode="document" [variables]="catalogue" [(value)]="doc" />
        <pre [style]="mono">{{ shortData(doc()) }}</pre>
      </div>`,
  }),
};

/** Checks. */
export const VariableChecks: Story = {
  name: 'Unknown variables and checks',
  parameters: about(
    'A variable the catalogue does not have is outlined in red, and the variableIssues output lists every problem - unknown variables and formats, unclosed blocks, missing fallbacks and images without alternative text.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(
        '<p>Hello {{ customer.firstName }}, your code is {{ customer.code }}.</p><!-- {{#if customer.vip}} --><p>Thanks for being with us.</p>',
      ),
      issues: signal<readonly AndesTemplateIssue[]>([]),
    },
    template: `
      <div [style]="column">
        <andes-rich-text-editor aria-label="Checked template" [variables]="catalogue" [(value)]="doc" (variableIssues)="issues.set($event)" minHeight="8rem" />
        @for (issue of issues(); track $index) {
        <div [style]="row"><andes-tag [color]="issue.severity === 'error' ? 'error' : 'warning'">{{ issue.severity }}</andes-tag><span [style]="text">{{ issue.message }}</span></div>
        }
      </div>`,
  }),
};

/** Preview. */
export const VariablePreview: Story = {
  name: 'Preview with data',
  parameters: about(
    'The preview button shows the document merged with the preview data through the template engine, read only, and the data can be switched to see another customer.',
  ),
  render: () => ({
    props: {
      ...shared,
      catalogue: SAMPLE_VARIABLES,
      doc: signal(CONTRACT_HTML),
      data: signal<unknown>(undefined),
      shown: signal(true),
      other: OTHER_CUSTOMER,
    },
    template: `
      <div [style]="wide">
        <div [style]="row">
          <andes-button size="sm" variant="secondary" (click)="data.set(undefined)">Sample customer</andes-button>
          <andes-button size="sm" variant="secondary" (click)="data.set(other)">Another customer</andes-button>
        </div>
        <andes-rich-text-editor aria-label="Contract preview" mode="document" [variables]="catalogue" [previewData]="data()" [(preview)]="shown" [(value)]="doc" />
      </div>`,
  }),
};

/** Sample values, each asked for with the control of its type. */
export const VariableSampleValues: Story = {
  name: 'Sample values by type',
  parameters: about(
    'An application that lets the author try other data asks for a date with a date picker, a number with a number input and a yes or no with a switch, and hands the result to the preview.',
  ),
  render: () => {
    const start = signal(new Date(2027, 1, 1));
    const months = signal<number>(6);
    const priority = signal(true);
    const data = computed(() => {
      const sample = andesTemplateSampleData(SAMPLE_VARIABLES);
      const day = start();
      return {
        ...sample,
        customer: { ...(sample['customer'] as object), vip: priority() },
        contract: {
          ...(sample['contract'] as object),
          // The local day: an ISO instant would shift it west of Greenwich.
          start: [day.getFullYear(), day.getMonth() + 1, day.getDate()]
            .map((part) => String(part).padStart(2, '0'))
            .join('-'),
          months: months(),
        },
      };
    });
    return {
      props: {
        ...shared,
        catalogue: SAMPLE_VARIABLES,
        doc: signal(CONTRACT_HTML),
        start,
        months,
        priority,
        data,
        pickStart: (value: unknown) => {
          if (value instanceof Date) start.set(value);
        },
        pickMonths: (value: unknown) => months.set(Number(value ?? 0)),
      },
      template: `
        <div [style]="wide">
          <div [style]="row">
            <andes-date-picker aria-label="Start date" [value]="start()" (valueChange)="pickStart($event)" />
            <andes-input-number style="width: 8rem" aria-label="Months" [min]="1" [value]="months()" (valueChange)="pickMonths($event)" />
            <andes-switch [(checked)]="priority">Priority customer</andes-switch>
          </div>
          <andes-rich-text-editor aria-label="Contract with sample values" mode="document" [variables]="catalogue" [previewData]="data()" [preview]="true" [(value)]="doc" />
        </div>`,
    };
  },
};
