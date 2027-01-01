/**
 * Draws into an element of `stage` that replaces what was there once it is ready. Each attempt
 * fills its own element, so a slow one cannot write over a newer one. Internal.
 *
 * @returns drops the attempt, for when what it draws is out of date.
 */
export function drawOnStage(
  stage: HTMLElement,
  draw: (sheet: HTMLElement) => Promise<void>,
  drawn: (done: boolean) => void,
): () => void {
  let stale = false;
  const sheet = stage.ownerDocument.createElement('span');
  sheet.hidden = true;
  stage.append(sheet);
  draw(sheet)
    .then(() => {
      if (stale) return sheet.remove();
      stage.replaceChildren(sheet);
      sheet.hidden = false;
      drawn(true);
    })
    .catch(() => {
      sheet.remove();
      if (!stale) drawn(false);
    });
  return () => (stale = true);
}
