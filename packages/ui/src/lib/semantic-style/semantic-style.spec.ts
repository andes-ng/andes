import { resolveSemantic, toStyleMap } from './semantic-style';

describe('toStyleMap', () => {
  it('turns camelCase keys into kebab-case and keeps custom properties as they are', () => {
    expect(toStyleMap({ backgroundColor: 'red', '--tag-gap': '2px' })).toEqual({
      'background-color': 'red',
      '--tag-gap': '2px',
    });
  });

  it('adds px to a bare number, but not to zero or a unitless property', () => {
    expect(
      toStyleMap({ width: 12, height: 0, opacity: 0.5, lineHeight: 2 }),
    ).toEqual({
      width: '12px',
      height: '0',
      opacity: '0.5',
      'line-height': '2',
    });
  });

  it('returns null when there is nothing to apply, so the binding is dropped', () => {
    expect([toStyleMap(undefined), toStyleMap(null)]).toEqual([null, null]);
  });
});

describe('resolveSemantic', () => {
  it('returns an object value as it is', () => {
    expect(resolveSemantic({ root: 'a' }, {})).toEqual({ root: 'a' });
  });

  it('calls a function value with the info it was given', () => {
    expect(
      resolveSemantic((info: { size: number }) => ({ size: info.size }), {
        size: 3,
      }),
    ).toEqual({ size: 3 });
  });

  it('leaves the result unset when the function returns nothing or null', () => {
    expect([
      resolveSemantic(() => null, {}),
      resolveSemantic(() => undefined, {}),
      resolveSemantic(undefined, {}),
    ]).toEqual([undefined, undefined, undefined]);
  });
});
