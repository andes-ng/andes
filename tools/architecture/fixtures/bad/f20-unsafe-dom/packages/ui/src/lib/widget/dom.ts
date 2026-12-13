import { DomSanitizer } from '@angular/platform-browser';
import crypto from 'node:crypto';
export function render(
  el: HTMLElement,
  html: string,
  sanitizer: DomSanitizer,
  pattern: string,
): void {
  el.innerHTML = html;
  el.insertAdjacentHTML('beforeend', html);
  crypto.pseudoRandomBytes(8);
  sanitizer.bypassSecurityTrustHtml(html);
  eval(html);
  const f = new Function(html);
  setTimeout('run()', 1);
  const unsafe = /(a+)+$/;
  const dynamic = new RegExp(pattern);
  void f;
  void unsafe;
  void dynamic;
}
