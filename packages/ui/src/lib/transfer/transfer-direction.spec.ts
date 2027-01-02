import { readFileSync } from 'node:fs';

const css = readFileSync('packages/ui/src/lib/transfer/transfer.css', 'utf8');

describe('transfer in a right-to-left page', () => {
  it('mirrors each arrow with its own rule, which the compiler keeps apart', () => {
    for (const icon of ['move-icon', 'page-icon']) {
      expect(css).toContain(
        `:host-context([dir='rtl']) .andes-transfer__${icon} {`,
      );
    }
  });

  it('keeps the page counter in reading order', () => {
    expect(css).toMatch(/\.andes-transfer__page-text\s*\{[^}]*direction: ltr/);
  });
});
