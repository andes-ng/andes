import { andesSupportsAriaExpanded } from './aria-expanded-support';

function element(html: string): Element {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host.firstElementChild as Element;
}

describe('andesSupportsAriaExpanded', () => {
  it.each([
    '<button type="button"></button>',
    '<a href="#x"></a>',
    '<input type="button" />',
    '<div role="combobox"></div>',
    '<span role="button"></span>',
    '<my-wrapper></my-wrapper>',
  ])('accepts %s', (html) => {
    expect(andesSupportsAriaExpanded(element(html))).toBe(true);
  });

  it.each([
    '<div tabindex="0"></div>',
    '<span></span>',
    '<input type="password" />',
    '<textarea></textarea>',
    '<a></a>',
    '<my-tag tabindex="0"></my-tag>',
  ])('rejects %s, whose role does not take the state', (html) => {
    expect(andesSupportsAriaExpanded(element(html))).toBe(false);
  });
});
