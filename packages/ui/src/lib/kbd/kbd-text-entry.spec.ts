import { andesIsTextEntry } from './kbd-text-entry';

function pressedIn(markup: string): boolean {
  const box = document.createElement('div');
  box.innerHTML = markup;
  document.body.append(box);
  let answer = false;
  box.addEventListener('keydown', (event) => {
    answer = andesIsTextEntry(event);
  });
  const target = box.querySelector('[data-target]') ?? box;
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'b', bubbles: true }),
  );
  box.remove();
  return answer;
}

describe('andesIsTextEntry', () => {
  it.each([
    '<input data-target />',
    '<textarea data-target></textarea>',
    '<select data-target></select>',
    '<div contenteditable="true"><span data-target>x</span></div>',
    '<div role="combobox" data-target></div>',
  ])('is true where the key writes or picks: %s', (markup) => {
    expect(pressedIn(markup)).toBe(true);
  });

  it.each([
    '<button data-target></button>',
    '<input type="checkbox" data-target />',
    '<div contenteditable="false" data-target></div>',
  ])('is false on a control that takes no text: %s', (markup) => {
    expect(pressedIn(markup)).toBe(false);
  });
});
