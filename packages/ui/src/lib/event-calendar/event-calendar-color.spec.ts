import { AndesColor } from '../color-picker';
import {
  colorFromPicker,
  DEFAULT_COLOR_HEX,
  PALETTE_HEX,
  pickerColorOf,
} from './event-calendar-color';

describe('event colors and the picker', () => {
  it('shows the hue of a palette name, a color as written, or the default', () => {
    expect(pickerColorOf('teal')).toBe(PALETTE_HEX['teal']);
    expect(pickerColorOf('#123456')).toBe('#123456');
    expect(pickerColorOf(null)).toBe(DEFAULT_COLOR_HEX);
    expect(pickerColorOf(undefined)).toBe(DEFAULT_COLOR_HEX);
  });

  it('stores a palette name for a swatch and the text for any other color', () => {
    expect(colorFromPicker(PALETTE_HEX['red']?.toUpperCase())).toBe('red');
    expect(colorFromPicker('#123456')).toBe('#123456');
    expect(colorFromPicker(AndesColor.fromRgb(220, 38, 38))).toBe('red');
    expect(colorFromPicker('')).toBeNull();
    expect(colorFromPicker(7)).toBeNull();
  });
});
