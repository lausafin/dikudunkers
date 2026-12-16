import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getClubSeason } from './season.ts';

describe('getClubSeason', () => {
  it('keeps late August in the spring half of the previous club year', () => {
    const season = getClubSeason(new Date('2026-08-31T21:30:00Z'));
    assert.equal(season.label, 'FORÅRSSÆSON');
    assert.equal(season.years, '25/26');
    assert.equal(season.shine, false);
  });

  it('opens the new club year at midnight on 1 Sep Copenhagen time', () => {
    const season = getClubSeason(new Date('2026-08-31T22:00:00Z'));
    assert.equal(season.label, 'NY SÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, true);
  });

  it('keeps the announcement through 30 Sep', () => {
    const season = getClubSeason(new Date('2026-09-30T10:00:00Z'));
    assert.equal(season.label, 'NY SÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, true);
  });

  it('drops the announcement on 1 Oct', () => {
    const season = getClubSeason(new Date('2026-09-30T22:00:00Z'));
    assert.equal(season.label, 'EFTERÅRSSÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, false);
  });

  it('shows the autumn season on 16 Dec 2026 without shine', () => {
    const season = getClubSeason(new Date('2026-12-16T11:00:00Z'));
    assert.equal(season.label, 'EFTERÅRSSÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, false);
  });

  it('keeps January in the autumn half', () => {
    const season = getClubSeason(new Date('2027-01-31T22:30:00Z'));
    assert.equal(season.label, 'EFTERÅRSSÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, false);
  });

  it('opens spring at midnight on 1 Feb Copenhagen time', () => {
    const season = getClubSeason(new Date('2027-01-31T23:00:00Z'));
    assert.equal(season.label, 'NY SÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, true);
  });

  it('keeps the spring announcement through 28 Feb', () => {
    const season = getClubSeason(new Date('2027-02-28T11:00:00Z'));
    assert.equal(season.label, 'NY SÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, true);
  });

  it('keeps a leap-day February in the opening month', () => {
    const season = getClubSeason(new Date('2028-02-29T11:00:00Z'));
    assert.equal(season.label, 'NY SÆSON');
    assert.equal(season.years, '27/28');
    assert.equal(season.shine, true);
  });

  it('drops the announcement on 1 Mar and stays in the same club year', () => {
    const season = getClubSeason(new Date('2027-02-28T23:00:00Z'));
    assert.equal(season.label, 'FORÅRSSÆSON');
    assert.equal(season.years, '26/27');
    assert.equal(season.shine, false);
  });

  it('rolls the year label at midnight on 1 Sep 2027', () => {
    const season = getClubSeason(new Date('2027-08-31T22:00:00Z'));
    assert.equal(season.label, 'NY SÆSON');
    assert.equal(season.years, '27/28');
    assert.equal(season.shine, true);
  });
});
