import { andesCssLength } from './table-context';

describe('andesCssLength', () => {
  it.each([
    [120, '120px'],
    ['120', '120px'],
    ['-12', '-12px'],
    ['12.5', '12.5px'],
    ['-0.5', '-0.5px'],
  ])('reads %j as pixels: %s', (value, expected) => {
    expect(andesCssLength(value)).toBe(expected);
  });

  it.each(['12.', '.5', '--1', '1.2.3', '12px', '50%', 'auto', '1 2'])(
    'passes %j through as written',
    (value) => {
      expect(andesCssLength(value)).toBe(value);
    },
  );

  it.each([null, undefined, ''])('turns %j into no length', (value) => {
    expect(andesCssLength(value)).toBeNull();
  });
});
