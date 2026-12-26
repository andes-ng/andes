import type { Mock } from 'vitest';

/**
 * Stands in for the print dialog of a frame. jsdom creates the frame and its document but
 * implements neither `print` nor `focus` on its window, so both are replaced on every frame read
 * while the spy lives: `print` calls `onPrint` with the frame while its page is still attached,
 * then reports the dialog closed.
 *
 * Internal to the unit tests: excluded from the library build in `tsconfig.lib.json`.
 */
export function stubFramePrint(
  onPrint: (frame: HTMLIFrameElement) => void,
): Mock<() => void> {
  const read = Object.getOwnPropertyDescriptor(
    HTMLIFrameElement.prototype,
    'contentWindow',
  )?.get;
  const print = vi.fn<() => void>();
  vi.spyOn(
    HTMLIFrameElement.prototype,
    'contentWindow',
    'get',
  ).mockImplementation(function (this: HTMLIFrameElement) {
    const view = read?.call(this) as Window & typeof globalThis;
    view.focus = () => undefined;
    view.print = () => {
      print();
      onPrint(this);
      view.dispatchEvent(new view.Event('afterprint'));
    };
    return view;
  });
  return print;
}
