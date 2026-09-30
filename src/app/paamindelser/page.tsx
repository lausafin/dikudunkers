import BackgroundBlobs from '@/components/BackgroundBlobs';
import Link from 'next/link';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

type PageProps = {
  searchParams: Promise<{ status?: string; token?: string }>;
};

export default async function PaamindelserPage({ searchParams }: PageProps) {
  const { status, token } = await searchParams;

  const copy =
    status === 'ok'
      ? {
          title: 'Du er tilmeldt',
          body: 'Du får besked før næste træning, når påmindelserne er klar. Du kan altid afmelde dig senere.',
        }
      : status === 'unsubscribed'
        ? {
            title: 'Du er afmeldt',
            body: 'Du modtager ikke længere træningspåmindelser. Du kan tilmelde dig igen fra velkomstmailen, hvis du ombestemmer dig.',
          }
        : status === 'error'
          ? {
              title: 'Noget gik galt',
              body: 'Vi kunne ikke gemme dit valg lige nu. Prøv igen fra velkomstmailen, eller skriv til os.',
            }
          : {
              title: 'Ugyldigt link',
              body: 'Linket virker ikke længere. Skriv til os, hvis du gerne vil tilmeldes træningspåmindelser.',
            };

  const showUndo = status === 'ok' && Boolean(token?.trim());

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16">
      <BackgroundBlobs />
      <div
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/50 bg-white/60 p-8 text-center shadow-[0_8px_32px_rgba(0,0,0,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-gray-900/60 dark:shadow-[0_8px_32px_rgba(0,0,0,0.2)]"
        role="status"
      >
        <p
          className={`${outfit.className} text-xs font-semibold uppercase tracking-[0.28em] text-amber-700/70 dark:text-amber-200/70`}
        >
          Påmindelser
        </p>
        <h1
          className={`${outfit.className} mt-3 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white`}
        >
          {copy.title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-gray-600 dark:text-gray-400">
          {copy.body}
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-full border border-white/60 bg-white/70 px-5 py-2.5 text-sm font-semibold text-gray-900 shadow-sm transition-colors hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
        >
          Til forsiden
        </Link>
        {showUndo ? (
          <p className="mt-5 text-sm text-gray-500 dark:text-gray-400">
            Fortrudt?{' '}
            <Link
              href={`/api/reminders/opt-out?token=${encodeURIComponent(token!.trim())}`}
              className="underline underline-offset-2 transition-colors hover:text-gray-700 dark:hover:text-gray-200"
            >
              Afmeld
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
