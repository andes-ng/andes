import {
  andesFromZonedWall,
  isValidTimeZone,
  andesNormalizeTimeZone,
  andesToZonedWall,
  zoneOffset,
} from './event-calendar-zone';

const wall = (date: Date) =>
  [
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
  ].join('-');

describe('display time zones', () => {
  it('knows IANA names, and local for anything else', () => {
    expect(isValidTimeZone('America/Lima')).toBe(true);
    expect(isValidTimeZone('Mars/Olympus')).toBe(false);
    expect(andesNormalizeTimeZone('local')).toBeNull();
    expect(andesNormalizeTimeZone(undefined)).toBeNull();
    expect(andesNormalizeTimeZone('Mars/Olympus')).toBeNull();
    expect(andesNormalizeTimeZone('Asia/Tokyo')).toBe('Asia/Tokyo');
  });

  it('puts an instant on the wall of a zone', () => {
    const instant = new Date(Date.UTC(2026, 2, 11, 15, 0));

    expect(wall(andesToZonedWall(instant, 'America/Lima'))).toBe(
      '2026-3-11-10-0',
    );
    expect(wall(andesToZonedWall(instant, 'Asia/Tokyo'))).toBe('2026-3-12-0-0');
    expect(andesToZonedWall(instant, null)).toBe(instant);
  });

  it('follows the daylight-saving change of the zone', () => {
    // New York moved its clocks on 8 March 2026: UTC-5 before, UTC-4 after.
    const before = new Date(Date.UTC(2026, 2, 8, 6, 59));
    const after = new Date(Date.UTC(2026, 2, 8, 7, 0));

    expect(zoneOffset('America/New_York', before.getTime())).toBe(
      -5 * 3_600_000,
    );
    expect(zoneOffset('America/New_York', after.getTime())).toBe(
      -4 * 3_600_000,
    );
    expect(wall(andesToZonedWall(before, 'America/New_York'))).toBe(
      '2026-3-8-1-59',
    );
    expect(wall(andesToZonedWall(after, 'America/New_York'))).toBe(
      '2026-3-8-3-0',
    );
  });

  it('brings a wall time back to the same instant, also around the change', () => {
    for (const instant of [
      new Date(Date.UTC(2026, 2, 8, 6, 30)),
      new Date(Date.UTC(2026, 2, 8, 7, 30)),
      new Date(Date.UTC(2026, 10, 1, 5, 30)),
      new Date(Date.UTC(2026, 6, 4, 12, 0)),
    ]) {
      const back = andesFromZonedWall(
        andesToZonedWall(instant, 'America/New_York'),
        'America/New_York',
      );

      expect(back.getTime()).toBe(instant.getTime());
    }
  });

  it('puts a time the zone skips just after the gap', () => {
    // 2:30 on 8 March 2026 does not exist in New York.
    const skipped = new Date(2026, 2, 8, 2, 30);
    const back = andesFromZonedWall(skipped, 'America/New_York');

    expect(wall(andesToZonedWall(back, 'America/New_York'))).toBe(
      '2026-3-8-3-30',
    );
  });
});
