import { collapsed } from './at-rule';
import { asAuthored, resolveLiteralVars } from './resolve-literals';

describe('resolveLiteralVars', () => {
  it('puts a color back where a rule reads it through a custom property of the sheet', () => {
    const css = `
:host { --andes-x-fg: #fff; }
.a { color: var(--andes-x-fg); }`;
    expect(resolveLiteralVars(css)).toContain('color: #fff;');
  });

  it('puts a fallback back inside the token it backs, closing the call tightly', () => {
    const css = `
:host { --andes-x-border-fallback: #e2e8f0; }
.a {
  border-color: var(
    --andes-color-border,
    var(--andes-x-border-fallback)
  );
}`;
    expect(resolveLiteralVars(css)).toContain(
      'border-color: var(--andes-color-border, #e2e8f0);',
    );
  });

  it('puts a whole shadow list back, commas and all', () => {
    const css = `
:host { --andes-x-shadow: 0 1px 2px rgb(0 0 0 / 8%), 0 3px 6px rgb(0 0 0 / 12%); }
.a { box-shadow: var(--andes-x-shadow); }`;
    expect(resolveLiteralVars(css)).toContain(
      'box-shadow: 0 1px 2px rgb(0 0 0 / 8%), 0 3px 6px rgb(0 0 0 / 12%);',
    );
  });

  it('leaves a custom property that does not hold a literal color alone', () => {
    const css = `
:host { --_ring: var(--andes-color-focus-ring); --andes-x-gap: 4px; }
.a { outline-color: var(--_ring); margin: var(--andes-x-gap); }`;
    const resolved = resolveLiteralVars(css);
    expect(resolved).toContain('outline-color: var(--_ring);');
    expect(resolved).toContain('margin: var(--andes-x-gap);');
  });

  it('leaves a custom property the sheet does not define alone', () => {
    const css = '.a { color: var(--andes-x-undefined); }';
    expect(resolveLiteralVars(css)).toBe(css);
  });
});

describe('asAuthored', () => {
  it('writes private durations and lengths where they are read and drops the hover query', () => {
    const css = `
      .a {
        --_value-a-duration: 2s;
        animation: ping var(--_value-a-duration) linear;
      }
      @media (hover: hover) {
        .a:hover {
          color: red;
        }
      }
    `;

    expect(collapsed(asAuthored(css))).toBe(
      ' .a { animation: ping 2s linear; } .a:hover { color: red; } ',
    );
  });
});
