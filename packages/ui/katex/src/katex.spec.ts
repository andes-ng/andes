import { katexFormula } from './katex';

const real = async () => (await import('katex')).default;

async function typeset(source: string, block = false) {
  const target = document.createElement('div');
  await katexFormula(real).draw(source, target, block);
  return target;
}

describe('the formula adapter of andes-markdown', () => {
  it('fetches the library only when a formula is drawn', async () => {
    const load = vi.fn(async () => ({ render: vi.fn() }));
    const formula = katexFormula(load);
    expect(load).not.toHaveBeenCalled();

    await formula.draw('x', document.createElement('div'), false);

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('draws the formula with a markup assistive technology can read', async () => {
    const target = await typeset('a^2');

    expect(target.querySelector('math')).not.toBeNull();
    expect(target.querySelector('.katex-display')).toBeNull();
  });

  it('sets a block formula on its own line', async () => {
    const target = await typeset('a^2', true);

    expect(target.querySelector('.katex-display')).not.toBeNull();
  });

  it('rejects a formula it cannot read', async () => {
    await expect(typeset('\\frac{1}')).rejects.toThrow();
  });

  it('makes no link or image from the commands of the document', async () => {
    const target = await typeset(
      '\\href{javascript:alert(1)}{x} \\includegraphics{https://a.test/b.png}',
    );

    expect(target.querySelector('a')).toBeNull();
    expect(target.querySelector('img')).toBeNull();
  });
});
