import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export type TrainingReminderEmailProps = {
  firstName?: string;
  whenLabel: string;
  title: string;
  location?: string;
  logoUrl: string;
  homeUrl: string;
  calendarUrl: string;
  unsubscribeUrl: string;
};

const colors = {
  canvas: '#f4f6fb',
  card: '#ffffff',
  navy: '#0f1c3f',
  navyMuted: '#3d4a6b',
  amber: '#c58a12',
  amberSoft: '#f3e6c4',
  border: '#e4e8f0',
  muted: '#6b7280',
};

export function TrainingReminderEmail({
  firstName,
  whenLabel,
  title,
  location,
  logoUrl,
  homeUrl,
  calendarUrl,
  unsubscribeUrl,
}: TrainingReminderEmailProps) {
  const greeting = firstName ? `Hej ${firstName}` : 'Hej';
  const preview = `${title} · ${whenLabel}`;

  return (
    <Html lang="da">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.heroBar} />

          <Section style={styles.card}>
            <Img
              src={logoUrl}
              width={72}
              height={64}
              alt="DIKU Dunkers"
              style={styles.logo}
            />

            <Text style={styles.eyebrow}>TRÆNINGSPÅMINDELSE</Text>
            <Heading as="h1" style={styles.heading}>
              {greeting}
            </Heading>

            <Text style={styles.bodyText}>
              Bare en venlig påmindelse om den næste træning — vi ses i hallen.
            </Text>

            <Section style={styles.eventCard}>
              <Text style={styles.eventWhen}>{whenLabel}</Text>
              <Text style={styles.eventTitle}>{title}</Text>
              {location ? <Text style={styles.eventLocation}>{location}</Text> : null}
            </Section>

            <Section style={styles.ctaWrap}>
              <Button href={calendarUrl} style={styles.primaryButton}>
                Se kalenderen
              </Button>
            </Section>

            <Text style={styles.manageText}>
              <Link href={homeUrl} style={styles.manageLink}>
                dikudunkers.dk
              </Link>
            </Text>
          </Section>

          <Hr style={styles.hr} />

          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              <Link href={unsubscribeUrl} style={styles.footerLink}>
                Afmeld træningspåmindelser
              </Link>
              {' · '}
              <Link href="mailto:info@dikudunkers.dk" style={styles.footerLink}>
                info@dikudunkers.dk
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export default TrainingReminderEmail;

const styles = {
  body: {
    backgroundColor: colors.canvas,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    margin: 0,
    padding: '32px 12px',
  },
  container: {
    maxWidth: '480px',
    margin: '0 auto',
  },
  heroBar: {
    height: '6px',
    borderRadius: '6px 6px 0 0',
    background: `linear-gradient(90deg, ${colors.navy} 0%, ${colors.amber} 100%)`,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: '0 0 16px 16px',
    border: `1px solid ${colors.border}`,
    borderTop: 'none',
    padding: '36px 32px 32px',
    textAlign: 'center' as const,
  },
  logo: {
    margin: '0 auto 20px',
    display: 'block',
  },
  eyebrow: {
    margin: '0 0 8px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.22em',
    color: colors.amber,
  },
  heading: {
    margin: '0 0 16px',
    fontSize: '28px',
    lineHeight: '1.2',
    fontWeight: 800,
    color: colors.navy,
  },
  bodyText: {
    margin: '0 0 24px',
    fontSize: '15px',
    lineHeight: '1.6',
    color: colors.navyMuted,
  },
  eventCard: {
    margin: '0 0 28px',
    padding: '18px 16px',
    borderRadius: '14px',
    border: `1px solid ${colors.border}`,
    backgroundColor: '#fafbfd',
  },
  eventWhen: {
    margin: '0 0 6px',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    color: colors.amber,
  },
  eventTitle: {
    margin: '0 0 4px',
    fontSize: '18px',
    fontWeight: 700,
    color: colors.navy,
  },
  eventLocation: {
    margin: 0,
    fontSize: '14px',
    color: colors.muted,
  },
  ctaWrap: {
    margin: '0 0 20px',
  },
  primaryButton: {
    backgroundColor: colors.navy,
    color: '#ffffff',
    borderRadius: '999px',
    padding: '12px 28px',
    fontSize: '14px',
    fontWeight: 700,
    textDecoration: 'none',
    display: 'inline-block',
  },
  manageText: {
    margin: 0,
    fontSize: '13px',
  },
  manageLink: {
    color: colors.muted,
    textDecoration: 'underline',
  },
  hr: {
    borderColor: colors.border,
    margin: '24px 0 12px',
  },
  footer: {
    textAlign: 'center' as const,
  },
  footerText: {
    margin: 0,
    fontSize: '12px',
    color: colors.muted,
  },
  footerLink: {
    color: colors.muted,
    textDecoration: 'underline',
  },
};
