import { printOrgChartImage } from './org-chart-print';

describe('printOrgChartImage', () => {
  it('leaves no timer behind once the print dialog closes', async () => {
    const view = document.defaultView;
    const print = vi.fn();
    Object.defineProperty(window, 'print', {
      configurable: true,
      value: print,
    });
    URL.createObjectURL = vi.fn(() => 'blob:chart');
    URL.revokeObjectURL = vi.fn();
    vi.useFakeTimers();
    try {
      const printed = printOrgChartImage(document, new Blob(['x']), 10, 10);
      await vi.advanceTimersByTimeAsync(0);
      expect(print).toHaveBeenCalled();
      view?.dispatchEvent(new Event('afterprint'));
      await printed;

      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
