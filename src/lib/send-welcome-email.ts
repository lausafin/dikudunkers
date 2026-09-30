import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { resend } from '@/lib/resend';

export type SendWelcomeEmailInput = {
  to: string;
  firstName?: string;
  membershipType?: string;
  manageUrl: string;
  remindersOptInUrl: string;
  homeUrl: string;
  logoUrl: string;
};

export async function sendWelcomeEmail(input: SendWelcomeEmailInput): Promise<void> {
  if (!resend) {
    console.warn('[welcome-email] RESEND_API_KEY mangler — springer velkomstmail over.');
    return;
  }

  const from = process.env.RESEND_FROM;
  if (!from) {
    console.warn('[welcome-email] RESEND_FROM mangler — springer velkomstmail over.');
    return;
  }

  const subject = input.firstName
    ? `Velkommen til DIKU Dunkers, ${input.firstName}!`
    : 'Velkommen til DIKU Dunkers!';

  try {
    const { data, error } = await resend.emails.send({
      from,
      to: input.to,
      subject,
      react: WelcomeEmail({
        firstName: input.firstName,
        membershipType: input.membershipType,
        logoUrl: input.logoUrl,
        homeUrl: input.homeUrl,
        manageUrl: input.manageUrl,
        remindersOptInUrl: input.remindersOptInUrl,
      }),
    });

    if (error) {
      console.error('[welcome-email] Resend fejl:', error);
      return;
    }

    console.log('[welcome-email] Sendt:', data?.id ?? 'ok');
  } catch (err) {
    console.error('[welcome-email] Uventet fejl:', err);
  }
}

export function appBaseUrl(): string {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/$/, '')}`;
  return 'http://localhost:3000';
}
