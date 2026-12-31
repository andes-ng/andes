import { andesRichTextToolbarFit } from './rich-text-toolbar-fit';

const measure = {
  groups: [
    [20, 20],
    [20, 20],
  ],
  gap: 2,
  separator: 10,
};

describe('andesRichTextToolbarFit', () => {
  it('keeps every control when they all fit in the row', () => {
    expect(andesRichTextToolbarFit(measure, 94, 20)).toBe(4);
  });

  it('keeps room for the button that opens the rest', () => {
    expect(andesRichTextToolbarFit(measure, 93, 20)).toBe(2);
    expect(andesRichTextToolbarFit(measure, 60, 20)).toBe(1);
  });

  it('keeps everything in a row that has not been laid out', () => {
    expect(andesRichTextToolbarFit(measure, 0, 20)).toBe(4);
  });
});
