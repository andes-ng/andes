import { andesMatchShortcut } from './kbd-match';

function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  return new KeyboardEvent('keydown', { key, ...init });
}

describe('andesMatchShortcut', () => {
  it('matches Mod as Command on a Mac and Control elsewhere', () => {
    const command = press('k', { metaKey: true });
    const control = press('k', { ctrlKey: true });

    expect(andesMatchShortcut('Mod+K', command, 'mac')).toBe('match');
    expect(andesMatchShortcut('Mod+K', control, 'mac')).toBe('none');
    expect(andesMatchShortcut('Mod+K', control, 'windows')).toBe('match');
    expect(andesMatchShortcut('Mod+K', command, 'windows')).toBe('none');
  });

  it('requires exactly the named modifiers', () => {
    const shifted = press('K', { ctrlKey: true, shiftKey: true });

    expect(andesMatchShortcut('Mod+K', shifted, 'windows')).toBe('none');
    expect(andesMatchShortcut('Mod+Shift+K', shifted, 'windows')).toBe('match');
    expect(andesMatchShortcut('K', press('k'), 'windows')).toBe('match');
  });

  it('matches a symbol that needs Shift to be typed', () => {
    const question = press('?', { shiftKey: true });

    expect(andesMatchShortcut('?', question, 'windows')).toBe('match');
  });

  it('reads named keys and their aliases', () => {
    expect(andesMatchShortcut('Esc', press('Escape'), 'windows')).toBe('match');
    expect(andesMatchShortcut('Up', press('ArrowUp'), 'windows')).toBe('match');
    expect(andesMatchShortcut('Space', press(' '), 'windows')).toBe('match');
    expect(
      andesMatchShortcut('Mod++', press('+', { ctrlKey: true }), 'windows'),
    ).toBe('match');
  });

  it('falls back to the physical key when Alt or Shift changes the character', () => {
    const optionK = press('˚', { altKey: true, code: 'KeyK' });
    const shiftOne = press('!', { shiftKey: true, code: 'Digit1' });

    expect(andesMatchShortcut('Alt+K', optionK, 'mac')).toBe('match');
    expect(andesMatchShortcut('Shift+1', shiftOne, 'windows')).toBe('match');
  });

  it('reports a sequence as pending until its last step', () => {
    const g = press('g');
    const i = press('i');

    expect(andesMatchShortcut('G then I', [g], 'windows')).toBe('pending');
    expect(andesMatchShortcut('G then I', [g, i], 'windows')).toBe('match');
    expect(andesMatchShortcut('G then I', [i], 'windows')).toBe('none');
    expect(andesMatchShortcut('G then I', [g, press('x')], 'windows')).toBe(
      'none',
    );
  });

  it('looks only at the most recent keys of a longer history', () => {
    const history = [press('x'), press('g'), press('i')];

    expect(andesMatchShortcut('G I', history, 'windows')).toBe('match');
  });

  it('ignores the keydown of a modifier inside a sequence', () => {
    const history = [
      press('g'),
      press('Shift', { shiftKey: true }),
      press('?', { shiftKey: true }),
    ];

    expect(andesMatchShortcut('G then ?', history, 'windows')).toBe('match');
  });

  it('matches nothing for an empty shortcut or history', () => {
    expect(andesMatchShortcut('', press('k'), 'windows')).toBe('none');
    expect(andesMatchShortcut('K', [], 'windows')).toBe('none');
  });
});
