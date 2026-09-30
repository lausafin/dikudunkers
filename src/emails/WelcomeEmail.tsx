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

export type WelcomeEmailProps = {
  firstName?: string;
  membershipType?: string;
  logoUrl: string;
  homeUrl: string;
  manageUrl: string;
  remindersOptInUrl: string;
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

export function WelcomeEmail({
  firstName,
  membershipType,
  logoUrl,
  homeUrl,
  manageUrl,
  remindersOptInUrl,
}: WelcomeEmailProps) {
  const heading = firstName ? `Velkommen, ${firstName}!` : 'Velkommen til holdet!';
  const preview = firstName
    ? `${firstName}, dit medlemskab hos DIKU Dunkers er aktivt.`
    : 'Dit medlemskab hos DIKU Dunkers er aktivt.';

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

            <Text style={styles.eyebrow}>DIKU DUNKERS</Text>
            <Heading as="h1" style={styles.heading}>
              {heading}
            </Heading>

            {membershipType ? (
              <Section style={styles.badgeWrap}>
                <Text style={styles.badge}>{membershipType}</Text>
              </Section>
            ) : null}

            <Text style={styles.bodyText}>
              Dit medlemskab er nu aktivt og bekræftet. Du kan se og administrere
              din aftale i din MobilePay-app.
            </Text>

            <Section style={styles.ctaWrap}>
              <Button href={homeUrl} style={styles.primaryButton}>
                Til forsiden
              </Button>
            </Section>

            <Section style={styles.secondaryWrap}>
              <Button href={remindersOptInUrl} style={styles.secondaryButton}>
                Få træningspåmindelser
              </Button>
            </Section>

            <Text style={styles.manageText}>
              <Link href={manageUrl} style={styles.manageLink}>
                Administrer medlemskab
              </Link>
            </Text>
          </Section>

          <Hr style={styles.hr} />

          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              <Link href={homeUrl} style={styles.footerLink}>
                dikudunkers.dk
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

export default WelcomeEmail;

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
  badgeWrap: {
    margin: '0 0 20px',
  },
  badge: {
    display: 'inline-block',
    margin: 0,
    padding: '6px 14px',
    borderRadius: '999px',
    border: `1px solid ${colors.amberSoft}`,
    backgroundColor: colors.amberSoft,
    color: colors.navy,
    fontSize: '12px',
    fontWeight: 700,
  },
  bodyText: {
    margin: '0 0 28px',
    fontSize: '15px',
    lineHeight: '1.6',
    color: colors.navyMuted,
  },
  ctaWrap: {
    margin: '0 0 12px',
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
  secondaryWrap: {
    margin: '0 0 20px',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    color: colors.navyMuted,
    borderRadius: '999px',
    padding: '10px 22px',
    fontSize: '13px',
    fontWeight: 600,
    textDecoration: 'none',
    display: 'inline-block',
    border: `1px solid ${colors.border}`,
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
    textDecoration: 'none',
  },
};
