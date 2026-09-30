import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { appBaseUrl } from '@/lib/send-welcome-email';
import { render } from '@react-email/components';
import { NextResponse } from 'next/server';

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const base = appBaseUrl();
  const html = await render(
    WelcomeEmail({
      firstName: 'Alex',
      membershipType: 'Kamphold',
      logoUrl: `${base}/logo.png`,
      homeUrl: `${base}/`,
      manageUrl: `${base}/api/auth/magic-login/preview-token`,
      remindersOptInUrl: `${base}/api/reminders/opt-in?token=preview-token`,
    })
  );

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}
