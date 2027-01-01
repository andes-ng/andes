import { Directive } from '@angular/core';

/**
 * Lets an anchor of the application be the anchor of `andes-link`, so that a router drives it:
 * `<andes-link><a andesLinkAnchor routerLink="/invoices">Invoices</a></andes-link>`. The link
 * keeps its treatment (colour, type, truncation, copy button, disabled state) and the library
 * needs no router of its own. `href`, `target`, `rel` and `download` belong to the anchor.
 */
@Directive({
  selector: 'a[andesLinkAnchor]',
  host: { class: 'andes-link' },
})
export class AndesLinkAnchor {}
