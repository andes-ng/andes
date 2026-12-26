import { Component } from '@angular/core';

@Component({
  selector: 'andes-widget',
  host: { id: 'widget' },
  template: `<button (click)="save()">Save</button>`,
})
export class AndesWidget {
  save(): void {
    this.saved = true;
  }

  saved = false;
}
