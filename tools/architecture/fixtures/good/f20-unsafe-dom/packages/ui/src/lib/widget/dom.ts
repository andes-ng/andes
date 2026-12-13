export function render(el: HTMLElement, text: string): void {
  el.textContent = text;
  setTimeout(() => el.focus(), 1);
  const safe = /^[a-z]+$/;
  void safe;
}
