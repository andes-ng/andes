import { Component, Injectable, inject, input, output } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class WidgetService {}

@Component({ selector: 'andes-widget', template: '' })
export class Widget {
  readonly label = input('');
  readonly changed = output<string>();
  private readonly service = inject(WidgetService);
}
