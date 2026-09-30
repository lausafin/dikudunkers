import { TrainingReminderEmail } from '@/emails/TrainingReminderEmail';
import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { GOOGLE_CALENDAR_PUBLIC_URL } from '@/lib/calendar';
import { resend } from '@/lib/resend';
import { appBaseUrl } from '@/lib/send-welcome-email';
import { render } from '@react-email/render';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Dev-only: POST { "to": "you@example.com" } to send a welcome + training reminder sample.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (!resend) {
    return NextResponse.json(
      { error: 'RESEND_API_KEY mangler i .env.local' },
      { status: 500 },
    );
  }

  const from = process.env.RESEND_FROM;
  if (!from) {
    return NextResponse.json(
      { error: 'RESEND_FROM mangler i .env.local' },
      { status: 500 },
    );
  }

  let to = 'lau@dikudunkers.dk';
  try {
    const body = (await request.json()) as { to?: string };
    if (body.to?.includes('@')) to = body.to.trim();
  } catch {
    // default recipient
  }

  const base = appBaseUrl();
  const logoUrl = `${base.replace('http://localhost:3000', 'https://www.dikudunkers.dk').replace('http://localhost:3001', 'https://www.dikudunkers.dk')}/logo.png`;
  const homeUrl = 'https://www.dikudunkers.dk/';
  const manageUrl = `${homeUrl}mit-abonnement`;
  const remindersOptInUrl = `${homeUrl}paamindelser?status=ok`;
  const unsubscribeUrl = `${homeUrl}paamindelser?status=ok`;

  const welcomeHtml = await render(
    WelcomeEmail({
      firstName: 'Lau',
      membershipType: 'Kamphold',
      logoUrl,
      homeUrl,
      manageUrl,
      remindersOptInUrl,
    }),
  );

  const reminderHtml = await render(
    TrainingReminderEmail({
      firstName: 'Lau',
      whenLabel: 'søndag 5. okt. · 20.00',
      title: 'Søndagstræning',
      location: 'DGI-Byen',
      logoUrl,
      homeUrl,
      calendarUrl: GOOGLE_CALENDAR_PUBLIC_URL,
      unsubscribeUrl,
    }),
  );

  const welcome = await resend.emails.send({
    from,
    to,
    subject: 'Velkommen til DIKU Dunkers, Lau! (test)',
    html: welcomeHtml,
  });

  const reminder = await resend.emails.send({
    from,
    to,
    subject: 'Træning i morgen · Søndagstræning (test)',
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
    },
    html: reminderHtml,
  });

  return NextResponse.json({
    to,
    welcome: welcome.error ?? { id: welcome.data?.id, ok: true },
    reminder: reminder.error ?? { id: reminder.data?.id, ok: true },
  });
}
