import { Component } from '@angular/core';

let nextId = 0;

@Component({
  selector: 'andes-widget',
  host: { '[id]': 'hostId' },
  template: `<button type="button">Save</button>`,
})
export class AndesWidget {
  protected readonly hostId = `andes-widget-${nextId++}`;
}
