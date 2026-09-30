import { Outfit } from 'next/font/google';
import { nextEventHeadline, type NextEvent } from '@/lib/calendar';

const outfit = Outfit({ subsets: ['latin'] });

function daysCopy(daysUntil: number) {
  if (daysUntil === 0) return { value: 'I dag', unit: null };
  if (daysUntil === 1) return { value: 'I morgen', unit: null };
  return { value: String(daysUntil), unit: 'dage' };
}

export default function NextTrainingStat({ event }: { event: NextEvent | null }) {
  if (!event) return null;

  const days = daysCopy(event.daysUntil);
  const isMatch = event.kind === 'match';
  const headline = nextEventHeadline(event);
  const numberClass = isMatch
    ? 'text-orange-700 dark:text-orange-300'
    : 'text-gray-900 dark:text-white';
  const labelClass = isMatch
    ? 'text-orange-800/70 dark:text-orange-200/70'
    : 'text-gray-500 dark:text-gray-400';

  return (
    <div className="flex items-center gap-5 border-b border-gray-200/50 px-6 py-4 dark:border-white/10">
      <div className="min-w-[4.5rem] shrink-0 text-center">
        <p className={`${outfit.className} whitespace-nowrap text-3xl font-extrabold leading-none tracking-tight ${numberClass}`}>
          {days.value}
        </p>
        {days.unit ? (
          <p className={`mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${labelClass}`}>
            {days.unit}
          </p>
        ) : null}
      </div>
      <div className="min-w-0">
        <p
          title={headline}
          className={`truncate text-[11px] font-semibold uppercase tracking-[0.14em] ${labelClass}`}
        >
          {headline}
        </p>
        <p className="mt-0.5 font-medium capitalize text-gray-900 dark:text-gray-100">
          {event.whenLabel}
        </p>
        {event.location ? (
          <p className="truncate text-sm text-gray-500 dark:text-gray-400">{event.location}</p>
        ) : null}
      </div>
    </div>
  );
}
