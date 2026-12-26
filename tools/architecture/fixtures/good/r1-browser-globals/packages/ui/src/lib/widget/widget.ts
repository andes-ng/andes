import { DOCUMENT, inject } from '@angular/core';

export function read(element: Element): unknown[] {
  const document = inject(DOCUMENT);
  const view = element.ownerDocument.defaultView;
  return [
    document.body,
    view?.innerWidth,
    view?.navigator.language,
    view?.localStorage.getItem('key'),
    view?.getComputedStyle(element),
  ];
}
