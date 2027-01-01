import { TestBed } from '@angular/core/testing';

import { AndesProgress } from './progress';

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(AndesProgress);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const query = (selector: string) => host.querySelector<HTMLElement>(selector);
  const bar = () => query('[role="progressbar"]');
  return { fixture, host, query, bar };
}

describe('progress indeterminate', () => {
  it('reports unknown progress even when a value is set', () => {
    const { bar, query } = render({ indeterminate: true, percent: 40 });

    expect(bar()?.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar()?.getAttribute('data-indeterminate')).toBe('');
    expect(query('.andes-progress__indicator')?.style.width).toBe('');
  });
});

describe('progress thresholds', () => {
  const thresholds = [
    { from: 70, variant: 'warning' },
    { from: 90, variant: 'danger' },
  ];

  it.each([
    [69, 'andes-progress--primary'],
    [70, 'andes-progress--warning'],
    [95, 'andes-progress--danger'],
  ])('colors %i percent by the highest range reached', (percent, name) => {
    const { bar } = render({ percent, thresholds });

    expect(bar()?.classList).toContain(name);
  });

  it('reads ranges as percentages of a custom scale, in any order', () => {
    const { bar } = render({
      value: 190,
      max: 200,
      thresholds: [...thresholds].reverse(),
    });

    expect(bar()?.classList).toContain('andes-progress--danger');
  });

  it('lets a success status win over the range', () => {
    const { bar } = render({ percent: 95, thresholds, status: 'success' });

    expect(bar()?.classList).toContain('andes-progress--success');
  });
});

describe('progress buffer', () => {
  it.each([
    [{ percent: 30, buffer: 60 }, '60%'],
    [{ value: 30, max: 200, buffer: 100 }, '50%'],
    [{ percent: 30, buffer: 140 }, '100%'],
  ])('draws %o behind the value as %s of the line', (inputs, width) => {
    const { query, bar } = render(inputs);

    expect(query('.andes-progress__buffer')?.style.width).toBe(width);
    expect(bar()?.getAttribute('aria-valuenow')).toBe('30');
  });

  it('draws a second arc on a ring', () => {
    const { query } = render({ type: 'circle', percent: 30, buffer: 60 });

    expect(query('.andes-progress__circle-buffer')).not.toBeNull();
  });

  it('draws nothing while the progress is unknown', () => {
    const { query } = render({ indeterminate: true, buffer: 60 });

    expect(query('.andes-progress__buffer')).toBeNull();
  });
});

describe('progress segments', () => {
  const segments = [
    { label: 'Photos', value: 40, text: '40 GB' },
    { label: 'Documents', value: 20, color: 'purple' },
  ];

  function legend(host: HTMLElement): string[] {
    return [...host.querySelectorAll('.andes-progress__legend-item')].map(
      (item) => (item.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
  }

  it('reports the sum of the segments as the value of the meter', () => {
    const { bar } = render({ segments, max: 200 });

    expect(bar()?.getAttribute('aria-valuenow')).toBe('60');
    expect(bar()?.getAttribute('aria-valuemax')).toBe('200');
  });

  it('draws one part per segment, as wide as its share of the scale', () => {
    const { host } = render({ segments, max: 200 });
    const parts = [
      ...host.querySelectorAll<HTMLElement>('.andes-progress__segment'),
    ];

    expect(parts.map((part) => part.style.width)).toEqual(['20%', '10%']);
  });

  it('cuts the parts off at the end of the scale', () => {
    const { host } = render({
      segments: [
        { label: 'Used', value: 80 },
        { label: 'Reserved', value: 50 },
      ],
    });
    const parts = [
      ...host.querySelectorAll<HTMLElement>('.andes-progress__segment'),
    ];

    expect(parts.map((part) => part.style.width)).toEqual(['80%', '20%']);
  });

  it('lists every segment in a legend outside the meter', () => {
    const { host, bar } = render({ segments, max: 200 });

    expect(legend(host)).toEqual(['Photos 40 GB', 'Documents 10%']);
    expect(bar()?.querySelector('.andes-progress__legend-item')).toBeNull();
  });

  it('draws neither parts nor legend while the progress is unknown', () => {
    const { host, query } = render({ indeterminate: true, segments });

    expect(legend(host)).toEqual([]);
    expect(query('.andes-progress__segment')).toBeNull();
  });
});
