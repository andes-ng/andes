import {
  domPointToModel,
  modelPointToDom,
  readDomSelection,
  readRunsFromDom,
  revealCaret,
  writeDomSelection,
} from './rich-text-dom';
import { makeBlock, makeRun, paragraph } from './rich-text-model';
import { present } from './present';

const blocks = [
  { ...paragraph('Hello'), id: 'a' },
  { ...makeBlock('list-item', [makeRun('item')], { list: 'task' }), id: 'b' },
  { ...makeBlock('divider'), id: 'c' },
  { ...paragraph(''), id: 'd' },
];

function build(): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = [
    '<p data-rte-block="a" data-rte-text><span data-rte-run data-marks="">He</span><span data-rte-run data-marks="bold">ll</span><span data-rte-run data-marks="">o</span></p>',
    '<ul><li data-rte-block="b"><span contenteditable="false"><input type="checkbox"></span><div data-rte-text>item</div></li></ul>',
    '<hr data-rte-block="c" contenteditable="false">',
    '<p data-rte-block="d" data-rte-text><br data-rte-filler></p>',
  ].join('');
  document.body.appendChild(root);
  return root;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('DOM <-> model positions', () => {
  it('counts the text in front of a position, across inline elements', () => {
    const root = build();
    const bold = present(root.querySelectorAll('span[data-rte-run]')[1])
      .firstChild as Node;

    expect(domPointToModel(root, blocks, bold, 1)).toEqual({
      index: 0,
      offset: 3,
    });
    expect(
      domPointToModel(
        root,
        blocks,
        root.querySelector('p')?.lastChild?.firstChild as Node,
        1,
      ),
    ).toEqual({ index: 0, offset: 5 });
  });

  it('reads an element position (a child index) as the text before that child', () => {
    const root = build();
    const first = root.querySelector('p') as HTMLElement;

    expect(domPointToModel(root, blocks, first, 0)).toEqual({
      index: 0,
      offset: 0,
    });
    expect(domPointToModel(root, blocks, first, 2)).toEqual({
      index: 0,
      offset: 4,
    });
    expect(domPointToModel(root, blocks, first, 3)).toEqual({
      index: 0,
      offset: 5,
    });
  });

  it('maps a list item through its inner text element and ignores the checkbox', () => {
    const root = build();
    const item = root.querySelector('li') as HTMLElement;
    const text = item.querySelector('[data-rte-text]')?.firstChild as Node;

    expect(domPointToModel(root, blocks, text, 2)).toEqual({
      index: 1,
      offset: 2,
    });
    expect(domPointToModel(root, blocks, item, 0)).toEqual({
      index: 1,
      offset: 0,
    });
    expect(domPointToModel(root, blocks, item, 2)).toEqual({
      index: 1,
      offset: 4,
    });
    expect(
      domPointToModel(root, blocks, item.querySelector('input') as Node, 0),
    ).toEqual({ index: 1, offset: 0 });
  });

  it('puts a position on a divider at its start, and in an empty block at 0', () => {
    const root = build();

    expect(
      domPointToModel(
        root,
        blocks,
        root.querySelector('hr')?.parentNode as Node,
        2,
      ),
    ).toEqual({ index: 2, offset: 0 });
    expect(
      domPointToModel(
        root,
        blocks,
        root.querySelector('[data-rte-filler]')?.parentNode as Node,
        0,
      ),
    ).toEqual({ index: 3, offset: 0 });
  });

  it('places a position between blocks on the next block, and after the last on its end', () => {
    const root = build();
    document.body.insertAdjacentText('beforeend', 'x');

    expect(domPointToModel(root, blocks, root, 0)).toEqual({
      index: 0,
      offset: 0,
    });
    expect(domPointToModel(root, blocks, root, 4)).toEqual({
      index: 3,
      offset: 0,
    });
  });

  it('returns null outside the editor', () => {
    const root = build();

    expect(domPointToModel(root, blocks, document.body, 0)).toBeNull();
  });

  it('goes back from the model to the DOM, preferring the earlier text node at a boundary', () => {
    const root = build();
    const at = (offset: number) =>
      modelPointToDom(root, blocks, { index: 0, offset });

    expect(at(0)).toMatchObject({ offset: 0 });
    expect((at(2)?.node as Text).data).toBe('He');
    expect(at(2)?.offset).toBe(2);
    expect((at(3)?.node as Text).data).toBe('ll');
    expect(at(5)?.offset).toBe(1);
    expect(modelPointToDom(root, blocks, { index: 3, offset: 0 })?.node).toBe(
      root.querySelector('[data-rte-filler]')?.parentNode,
    );
    expect(modelPointToDom(root, blocks, { index: 2, offset: 0 })?.node).toBe(
      root,
    );
    expect(modelPointToDom(root, blocks, { index: 9, offset: 0 })).toBeNull();
  });

  it('writes and reads the browser selection', () => {
    const root = build();

    expect(
      writeDomSelection(root, blocks, {
        anchor: { index: 0, offset: 1 },
        focus: { index: 1, offset: 3 },
      }),
    ).toBe(true);
    expect(readDomSelection(root, blocks)).toEqual({
      anchor: { index: 0, offset: 1 },
      focus: { index: 1, offset: 3 },
    });
    expect(
      writeDomSelection(root, blocks, {
        anchor: { index: 0, offset: 1 },
        focus: { index: 1, offset: 3 },
      }),
    ).toBe(false);
  });

  it('reads the runs a block shows, with their marks, after the browser edited it', () => {
    const root = build();
    const p = root.querySelector('p') as HTMLElement;
    p.appendChild(document.createTextNode('!'));

    expect(readRunsFromDom(p)).toEqual([
      makeRun('He'),
      makeRun('ll', ['bold']),
      makeRun('o!'),
    ]);
  });
});

/* jsdom does no layout, so the boxes are given by hand. */
describe('following the caret', () => {
  const box = (top: number, bottom: number) => () =>
    ({ top, bottom, height: bottom - top }) as DOMRect;

  function scroller(caretTop: number) {
    const host = document.createElement('div');
    host.innerHTML =
      '<div style="overflow: auto; padding: 10px 0"><p><br></p></div>';
    document.body.appendChild(host);
    const area = present(host.querySelector('div'));
    const line = present(host.querySelector('p'));
    Object.defineProperty(area, 'scrollHeight', { value: 500 });
    Object.defineProperty(area, 'clientHeight', { value: 100 });
    area.getBoundingClientRect = box(0, 100);
    present(line.querySelector('br')).getBoundingClientRect = box(
      caretTop,
      caretTop + 20,
    );
    area.scrollTop = 50;
    document.getSelection()?.setBaseAndExtent(line, 0, line, 0);
    return { host, area };
  }

  it('scrolls down to a caret on a new line under the visible area', () => {
    const { host, area } = scroller(110);

    revealCaret(host, host);

    expect(area.scrollTop).toBe(90);
  });

  it('scrolls up to a caret above the visible area', () => {
    const { host, area } = scroller(-15);

    revealCaret(host, host);

    expect(area.scrollTop).toBe(25);
  });

  it('stays put while the caret is in view', () => {
    const { host, area } = scroller(40);

    revealCaret(host, host);

    expect(area.scrollTop).toBe(50);
  });
});
