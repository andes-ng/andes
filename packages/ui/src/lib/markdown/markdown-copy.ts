/**
 * Puts `text` on the clipboard. Rejects when the page may not write to it (no secure context,
 * no permission, no clipboard at all); the caller shows the failure. Internal.
 */
export async function copyToClipboard(
  text: string,
  view: Window | null,
): Promise<void> {
  const clipboard = view?.navigator?.clipboard;
  if (!clipboard || typeof clipboard.writeText !== 'function') {
    throw new Error('The clipboard is not available.');
  }
  await clipboard.writeText(text);
}
