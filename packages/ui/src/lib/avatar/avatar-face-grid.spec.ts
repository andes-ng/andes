import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesAvatarFaceGrid } from './avatar-face-grid';

describe('AndesAvatarFaceGrid', () => {
  it('draws the person glyph for a face with neither a photo nor text', async () => {
    @Component({
      imports: [AndesAvatarFaceGrid],
      template: `<andes-avatar-face-grid label="People" [faces]="faces" />`,
    })
    class Host {
      readonly faces = [{ name: '', icon: true }];
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // The component registers its own icon: this test bed never calls `provideIcons`, so a
    // drawn svg proves the glyph is available without any setup from the consumer.
    const icons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('ng-icon'),
    );

    expect(icons.map((icon) => icon.querySelector('svg') !== null)).toEqual([
      true,
    ]);
  });
});
