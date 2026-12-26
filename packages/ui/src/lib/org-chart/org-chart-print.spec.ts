import { stubFramePrint } from '../../testing/print-frame';
import { PRINT_ATTRIBUTE, printOrgChartImage } from './org-chart-print';

describe('printOrgChartImage', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:chart');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => vi.restoreAllMocks());

  it('leaves no timer and no frame behind once the print dialog closes', async () => {
    const print = stubFramePrint(() => undefined);
    vi.useFakeTimers();
    try {
      const printed = printOrgChartImage(document, new Blob(['x']), 10, 10);
      await vi.advanceTimersByTimeAsync(0);
      await printed;

      expect(print).toHaveBeenCalledTimes(1);
      expect(vi.getTimerCount()).toBe(0);
      expect(document.querySelector(`[${PRINT_ATTRIBUTE}]`)).toBeNull();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:chart');
    } finally {
      vi.useRealTimers();
    }
  });
});
