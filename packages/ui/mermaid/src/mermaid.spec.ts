import { mermaidDrawing } from './mermaid';

function library(svg = '<svg width="100%" viewBox="0 0 120 40"></svg>') {
  return {
    initialize: vi.fn(),
    render: vi.fn(async (_id: string, source: string) => {
      if (source === 'broken') throw new Error('parse error');
      return { svg };
    }),
  };
}

describe('the diagram adapter of andes-markdown', () => {
  it('fetches the library only when a diagram is drawn', async () => {
    const api = library();
    const load = vi.fn(async () => api);
    const drawing = mermaidDrawing(load);

    expect(drawing.language).toBe('mermaid');
    expect(load).not.toHaveBeenCalled();

    await drawing.draw('graph LR', document.createElement('div'));

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('asks for the strict security level and no markup labels', async () => {
    const api = library();

    await mermaidDrawing(async () => api).draw(
      'graph LR',
      document.createElement('div'),
    );

    expect(api.initialize).toHaveBeenCalledWith(
      expect.objectContaining({
        securityLevel: 'strict',
        startOnLoad: false,
        htmlLabels: false,
        suppressErrorRendering: true,
      }),
    );
  });

  it('shows the drawing as a picture at its own size, so it runs nothing', async () => {
    const target = document.createElement('div');

    await mermaidDrawing(async () => library()).draw('graph LR', target);

    const picture = target.querySelector('img');
    expect(target.querySelector('svg')).toBeNull();
    expect(decodeURIComponent(picture?.src ?? '')).toContain(
      'width="120" height="40"',
    );
    expect(picture?.alt).toBe('');
  });

  it('rejects an invalid diagram and draws nothing', async () => {
    const target = document.createElement('div');

    await expect(
      mermaidDrawing(async () => library()).draw('broken', target),
    ).rejects.toThrow('parse error');
    expect(target.childElementCount).toBe(0);
  });
});
