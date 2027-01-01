import { andesToolbarFit } from './toolbar-fit';

const plain = (width: number) => ({ width, pinned: false });
const pinned = (width: number) => ({ width, pinned: true });
const space = { gap: 2, separator: 10 };

describe('andesToolbarFit', () => {
  const measure = {
    ...space,
    groups: [
      [plain(20), plain(20)],
      [plain(20), plain(20)],
    ],
  };

  it('keeps every control when they all fit in the row', () => {
    expect(andesToolbarFit(measure, 94, 20)).toEqual([
      false,
      false,
      false,
      false,
    ]);
  });

  it('keeps room for the button that opens the rest', () => {
    expect(andesToolbarFit(measure, 93, 20)).toEqual([
      false,
      false,
      true,
      true,
    ]);
    expect(andesToolbarFit(measure, 60, 20)).toEqual([false, true, true, true]);
  });

  it('keeps everything in a row that has not been laid out', () => {
    expect(andesToolbarFit(measure, 0, 20)).not.toContain(true);
  });

  it('never moves a pinned control out of the row', () => {
    const groups = [
      [plain(20), plain(20)],
      [plain(20), pinned(20)],
    ];

    expect(andesToolbarFit({ ...space, groups }, 90, 20)).toEqual([
      false,
      true,
      true,
      false,
    ]);
    expect(andesToolbarFit({ ...space, groups }, 10, 20)).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });
});
