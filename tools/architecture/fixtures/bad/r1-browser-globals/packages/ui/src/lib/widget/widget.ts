export function read(element: Element): unknown[] {
  return [
    document.body,
    window.innerWidth,
    navigator.language,
    localStorage.getItem('key'),
    getComputedStyle(element),
    typeof window === 'undefined',
    globalThis.document,
  ];
}
