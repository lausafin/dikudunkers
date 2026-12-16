const COPENHAGEN = 'Europe/Copenhagen';

export type ClubSeasonLabel = 'NY SÆSON' | 'EFTERÅRSSÆSON' | 'FORÅRSSÆSON';

export type ClubSeason = {
  label: ClubSeasonLabel;
  years: string;
  shine: boolean;
};

function copenhagenMonthAndYear(date: Date): { year: number; month: number } {
  const formatted = new Intl.DateTimeFormat('en-CA', {
    timeZone: COPENHAGEN,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
  const [year, month] = formatted.split('-').map(Number);

  return { year, month };
}

function twoDigitYear(year: number): string {
  return String(year % 100).padStart(2, '0');
}

/**
 * Club year runs 1 Sep–31 Aug. Autumn is 1 Sep–31 Jan, spring is 1 Feb–31 Aug.
 * The opening month of each half (September and February) is announced as a new season.
 */
export function getClubSeason(date: Date = new Date()): ClubSeason {
  const { year, month } = copenhagenMonthAndYear(date);
  const startYear = month >= 9 ? year : year - 1;
  const opening = month === 9 || month === 2;
  const spring = month >= 2 && month <= 8;

  return {
    label: opening ? 'NY SÆSON' : spring ? 'FORÅRSSÆSON' : 'EFTERÅRSSÆSON',
    years: `${twoDigitYear(startYear)}/${twoDigitYear(startYear + 1)}`,
    shine: opening,
  };
}
