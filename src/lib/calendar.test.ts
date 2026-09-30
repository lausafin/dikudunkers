import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  matchOpponentFromTitle,
  mergeUpcomingEvents,
  nextEventHeadline,
  upcomingEventsFromIcs,
} from './calendar.ts';

const sundaySeries = `BEGIN:VCALENDAR
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260906T200000
DTEND;TZID=Europe/Copenhagen:20260906T220000
RRULE:FREQ=WEEKLY;UNTIL=20260927T235959Z;BYDAY=SU
SUMMARY:Søndagstræning
LOCATION:DGI-Byen
END:VEVENT
BEGIN:VEVENT
DTSTART:20260905T180000Z
DTEND:20260905T200000Z
SUMMARY:Lørdagstræning
LOCATION:Islands Brygge
END:VEVENT
BEGIN:VEVENT
DTSTART:20260912T180000Z
DTEND:20260912T200000Z
SUMMARY:Lørdagstræning
LOCATION:Islands Brygge
END:VEVENT
BEGIN:VEVENT
DTSTART:20260919T180000Z
DTEND:20260919T200000Z
SUMMARY:Lørdagstræning
LOCATION:Islands Brygge
END:VEVENT
END:VCALENDAR`;

const matchSeries = `BEGIN:VCALENDAR
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260907T180000
DTEND;TZID=Europe/Copenhagen:20260907T200000
SUMMARY:Kamp vs Nørrebro
LOCATION:Hallen
END:VEVENT
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260914T180000
DTEND;TZID=Europe/Copenhagen:20260914T200000
SUMMARY:Kamp vs Amager
LOCATION:Hallen
END:VEVENT
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260921T180000
DTEND;TZID=Europe/Copenhagen:20260921T200000
SUMMARY:Kamp vs Østerbro
LOCATION:Hallen
END:VEVENT
END:VCALENDAR`;

describe('upcomingEventsFromIcs', () => {
  it('expands weekly Sunday recurrences between Saturday bookings', () => {
    const events = upcomingEventsFromIcs(sundaySeries, new Date('2026-09-02T12:00:00Z'), 4);
    assert.deepEqual(
      events.map((event) => event.whenLabel),
      [
        'lørdag 5. sep. · 20.00',
        'søndag 6. sep. · 20.00',
        'lørdag 12. sep. · 20.00',
        'søndag 13. sep. · 20.00',
      ],
    );
    assert.ok(events.every((event) => event.kind === 'training'));
  });

  it('expands a separate weekly Friday series', () => {
    const ics = `BEGIN:VCALENDAR
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260904T200000
DTEND;TZID=Europe/Copenhagen:20260904T220000
RRULE:FREQ=WEEKLY;UNTIL=20260925T235959Z;BYDAY=FR
SUMMARY:Fredagstræning
LOCATION:DGI-Byen
END:VEVENT
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260906T200000
DTEND;TZID=Europe/Copenhagen:20260906T220000
RRULE:FREQ=WEEKLY;UNTIL=20260927T235959Z;BYDAY=SU
SUMMARY:Søndagstræning
LOCATION:DGI-Byen
END:VEVENT
BEGIN:VEVENT
DTSTART:20260905T180000Z
DTEND:20260905T200000Z
SUMMARY:Lørdagstræning
END:VEVENT
BEGIN:VEVENT
DTSTART:20260912T180000Z
DTEND:20260912T200000Z
SUMMARY:Lørdagstræning
END:VEVENT
END:VCALENDAR`;
    const events = upcomingEventsFromIcs(ics, new Date('2026-09-02T12:00:00Z'), 4);
    assert.deepEqual(
      events.map((event) => event.whenLabel),
      [
        'fredag 4. sep. · 20.00',
        'lørdag 5. sep. · 20.00',
        'søndag 6. sep. · 20.00',
        'fredag 11. sep. · 20.00',
      ],
    );
  });

  it('honours EXDATE skipped weeks', () => {
    const ics = `BEGIN:VCALENDAR
BEGIN:VEVENT
DTSTART;TZID=Europe/Copenhagen:20260906T200000
DTEND;TZID=Europe/Copenhagen:20260906T220000
RRULE:FREQ=WEEKLY;UNTIL=20260927T235959Z;BYDAY=SU
EXDATE;TZID=Europe/Copenhagen:20260913T200000
SUMMARY:Søndagstræning
END:VEVENT
END:VCALENDAR`;
    const events = upcomingEventsFromIcs(ics, new Date('2026-09-02T12:00:00Z'), 4);
    assert.deepEqual(
      events.map((event) => event.whenLabel),
      ['søndag 6. sep. · 20.00', 'søndag 20. sep. · 20.00', 'søndag 27. sep. · 20.00'],
    );
  });

  it('tags match feeds with kind match', () => {
    const events = upcomingEventsFromIcs(matchSeries, new Date('2026-09-02T12:00:00Z'), 4, 'match');
    assert.equal(events.length, 3);
    assert.ok(events.every((event) => event.kind === 'match'));
  });
});

describe('mergeUpcomingEvents', () => {
  it('merges training and matches chronologically with kinds preserved', () => {
    const now = new Date('2026-09-02T12:00:00Z');
    const training = upcomingEventsFromIcs(sundaySeries, now, 80, 'training');
    const matches = upcomingEventsFromIcs(matchSeries, now, 80, 'match');
    const merged = mergeUpcomingEvents([training, matches], 4);

    assert.deepEqual(
      merged.map((event) => ({ when: event.whenLabel, kind: event.kind })),
      [
        { when: 'lørdag 5. sep. · 20.00', kind: 'training' },
        { when: 'søndag 6. sep. · 20.00', kind: 'training' },
        { when: 'mandag 7. sep. · 18.00', kind: 'match' },
        { when: 'lørdag 12. sep. · 20.00', kind: 'training' },
      ],
    );
  });

  it('caps the merged list at the given limit', () => {
    const now = new Date('2026-09-02T12:00:00Z');
    const training = upcomingEventsFromIcs(sundaySeries, now, 80, 'training');
    const matches = upcomingEventsFromIcs(matchSeries, now, 80, 'match');
    const merged = mergeUpcomingEvents([training, matches], 4);
    assert.equal(merged.length, 4);
  });

  it('keeps events from one feed when the other is empty', () => {
    const now = new Date('2026-09-02T12:00:00Z');
    const matches = upcomingEventsFromIcs(matchSeries, now, 80, 'match');
    const merged = mergeUpcomingEvents([[], matches], 4);
    assert.equal(merged.length, 3);
    assert.ok(merged.every((event) => event.kind === 'match'));
  });
});

describe('matchOpponentFromTitle', () => {
  it('extracts opponents from common title shapes', () => {
    assert.equal(matchOpponentFromTitle('Kamp vs Nørrebro'), 'Nørrebro');
    assert.equal(matchOpponentFromTitle('vs Rødovre'), 'Rødovre');
    assert.equal(matchOpponentFromTitle('Kamp mod Amager'), 'Amager');
    assert.equal(matchOpponentFromTitle('Kamp imod Østerbro'), 'Østerbro');
    assert.equal(matchOpponentFromTitle('Træning'), null);
  });
});

describe('nextEventHeadline', () => {
  it('names the opponent for matches when present', () => {
    assert.equal(nextEventHeadline({ kind: 'match', title: 'vs Rødovre' }), 'Næste kamp mod Rødovre');
    assert.equal(nextEventHeadline({ kind: 'match', title: 'Kamp' }), 'Næste kamp');
    assert.equal(nextEventHeadline({ kind: 'training', title: 'Søndagstræning' }), 'Næste træning');
  });
});
