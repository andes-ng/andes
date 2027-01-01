import { Directive } from '@angular/core';

/**
 * Related controls of an `andes-toolbar`: a line parts them from the next group, and in a wrapping
 * toolbar they move to another row together. Write it on an `ng-container`.
 */
@Directive({ selector: '[andesToolbarGroup]' })
export class AndesToolbarGroup {}
