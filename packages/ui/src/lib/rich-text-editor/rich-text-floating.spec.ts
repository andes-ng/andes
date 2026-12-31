import { andesRichTextPlaceFloating } from './rich-text-floating';

const bounds = { left: 0, top: 0, right: 600, bottom: 400 };
const bar = { width: 200, height: 40 };
const place = (left: number, top: number, width = 100, height = 50) =>
  andesRichTextPlaceFloating(
    { left, top, right: left + width, bottom: top + height },
    bar,
    bounds,
    8,
  );

describe('andesRichTextPlaceFloating', () => {
  it('centres the bar over the object without touching it', () => {
    expect(place(250, 100)).toEqual({ left: 200, top: 52, side: 'above' });
  });

  it('goes under an object with no room above', () => {
    expect(place(250, 20)).toEqual({ left: 200, top: 78, side: 'below' });
  });

  it('never leaves the sides of the editor', () => {
    expect(place(0, 100).left).toBe(0);
    expect(place(540, 100, 60).left).toBe(400);
  });

  it('stays at the top edge of an object that fills the view', () => {
    expect(place(0, 10, 600, 380)).toEqual({
      left: 200,
      top: 0,
      side: 'above',
    });
  });
});
