import { stateOf } from '../../testing/rich-text-kit';
import { AndesRichTextHistory } from './rich-text-history';

const a = stateOf('a‸');
const b = stateOf('ab‸');
const c = stateOf('abc‸');

describe('AndesRichTextHistory', () => {
  it('undoes and redoes', () => {
    const history = new AndesRichTextHistory();
    history.record(a, 'structure', 0);

    expect(history.canUndo).toBe(true);
    expect(history.undo(b)).toBe(a);
    expect(history.canRedo).toBe(true);
    expect(history.redo(a)).toBe(b);
    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);
  });

  it('returns null when there is nothing to undo or redo', () => {
    const history = new AndesRichTextHistory();

    expect(history.undo(a)).toBeNull();
    expect(history.redo(a)).toBeNull();
  });

  it('makes a run of typing one step', () => {
    const history = new AndesRichTextHistory();
    history.record(a, 'typing', 0);
    history.record(b, 'typing', 300);
    history.record(c, 'typing', 600);

    expect(history.undo(c)).toBe(a);
    expect(history.canUndo).toBe(false);
  });

  it('starts a new step after a pause, a different kind of change or a broken run', () => {
    const history = new AndesRichTextHistory(200, 1000);
    history.record(a, 'typing', 0);
    history.record(b, 'typing', 5000);
    history.record(c, 'format', 5100);

    expect(history.undo(stateOf('abcd‸'))).toBe(c);
    expect(history.undo(c)).toBe(b);
    expect(history.undo(b)).toBe(a);

    const broken = new AndesRichTextHistory();
    broken.record(a, 'typing', 0);
    broken.breakCoalescing();
    broken.record(b, 'typing', 100);

    expect(broken.undo(c)).toBe(b);
    expect(broken.undo(b)).toBe(a);
  });

  it('keeps deleting separate from typing but joins a run of deletes', () => {
    const history = new AndesRichTextHistory();
    history.record(a, 'delete', 0);
    history.record(b, 'delete', 100);
    history.record(c, 'typing', 200);

    expect(history.undo(stateOf('x‸'))).toBe(c);
    expect(history.undo(c)).toBe(a);
  });

  it('drops the redo steps when something new is recorded', () => {
    const history = new AndesRichTextHistory();
    history.record(a, 'structure', 0);
    history.undo(b);
    history.record(a, 'structure', 10);

    expect(history.canRedo).toBe(false);
  });

  it('keeps only the newest steps', () => {
    const history = new AndesRichTextHistory(3);
    for (let i = 0; i < 10; i++) {
      history.record(stateOf(`${i}‸`), 'structure', i);
    }
    let count = 0;
    while (history.undo(a)) {
      count += 1;
    }

    expect(count).toBe(3);
  });

  it('clears', () => {
    const history = new AndesRichTextHistory();
    history.record(a, 'structure', 0);
    history.clear();

    expect(history.canUndo).toBe(false);
  });
});
