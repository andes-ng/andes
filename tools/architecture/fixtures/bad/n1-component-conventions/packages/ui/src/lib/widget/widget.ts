import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Injectable,
  Input,
  Output,
  forwardRef,
} from '@angular/core';

@Injectable()
export class WidgetService {}

@Component({
  selector: 'andes-widget',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Default,
  template: '',
})
export class Widget {
  @Input() label = '';
  @Output() changed = new EventEmitter<string>();
  constructor(private readonly service: WidgetService) {}
}
