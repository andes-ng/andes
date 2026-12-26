export function render(el: HTMLElement, text: string): () => void {
  el.textContent = text;
  const timer = setTimeout(() => el.focus(), 1);
  const safe = /^[a-z]+$/;
  void safe;
  return () => clearTimeout(timer);
}
