/** The name a control takes from its content: its text, with the runs of space collapsed. */
export const nameOf = (element: Element | null | undefined): string =>
  (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
