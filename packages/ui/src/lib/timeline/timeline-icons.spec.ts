import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';

/*
  The pending marker is the library's spinner: this test bed never calls `provideIcons`, so an
  icon whose svg is drawn proves the spinner registers its own.
*/

@Component({
  imports: [AndesTimeline, AndesTimelineItem],
  template: `
    <andes-timeline aria-label="Order" [pending]="true">
      <andes-timeline-item>Created</andes-timeline-item>
    </andes-timeline>
  `,
})
class Host {}

describe('timeline icons', () => {
  it('draws the library spinner on the pending marker', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();

    const spinner = fixture.nativeElement.querySelector(
      'andes-spinner.andes-timeline-item__spinner',
    );

    expect(spinner?.querySelector('ng-icon svg')).not.toBeNull();
  });
});
