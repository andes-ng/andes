import { present } from './present';

describe('present', () => {
  it('returns a value that exists, falsy ones included', () => {
    expect(present(0)).toBe(0);
    expect(present('')).toBe('');
  });

  it('throws when the value is missing', () => {
    expect(() => present(undefined)).toThrow('missing');
    expect(() => present(null)).toThrow('missing');
  });
});
