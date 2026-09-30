// src/lib/vipps-userinfo.ts
import { Pool } from 'pg';
import { appBaseUrl, sendWelcomeEmail } from './send-welcome-email';
import { getVippsAccessToken } from './vipps';

function firstNameFrom(fullName?: string | null): string | undefined {
  const first = fullName?.trim().split(/\s+/)[0];
  return first || undefined;
}

export async function fetchAndSaveMemberData(agreementId: string, pool: Pool) {
  console.log(`[DIAGNOSTIC] Starting fulfillment for agreement: ${agreementId}`);

  const client = await pool.connect();
  console.log('[DIAGNOSTIC] Database client connected.');

  let memberId: number | undefined;
  let shouldSendWelcome = false;
  let welcomeEmail: string | undefined;
  let welcomeFirstName: string | undefined;
  let welcomeMembershipType: string | undefined;
  let welcomeAccessToken: string | undefined;

  try {
    await client.query('BEGIN');
    console.log('[DIAGNOSTIC] Transaction started.');

    console.log('[DIAGNOSTIC] 1. Fetching access token...');
    const accessToken = await getVippsAccessToken();
    console.log('[DIAGNOSTIC]    ... Access token fetched.');

    console.log(`[DIAGNOSTIC] 2. Fetching Vipps agreement ${agreementId}...`);
    const agrResponse = await fetch(`${process.env.VIPPS_API_BASE_URL}/recurring/v3/agreements/${agreementId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Ocp-Apim-Subscription-Key': process.env.VIPPS_RECURRING_SUB_KEY!,
        'Merchant-Serial-Number': process.env.VIPPS_MSN!,
      },
    });
    console.log(`[DIAGNOSTIC]    ... Agreement fetch response status: ${agrResponse.status}`);
    if (!agrResponse.ok) throw new Error(`Failed to fetch agreement. Status: ${agrResponse.status}`);
    const agreement = await agrResponse.json();
    if (!agreement.sub) throw new Error(`No 'sub' found in agreement.`);

    console.log(`[DIAGNOSTIC] 3. Fetching user info for sub: ${agreement.sub}...`);
    const userInfoResponse = await fetch(`${process.env.VIPPS_API_BASE_URL}/vipps-userinfo-api/userinfo/${agreement.sub}`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    console.log(`[DIAGNOSTIC]    ... User info fetch response status: ${userInfoResponse.status}`);
    if (!userInfoResponse.ok) throw new Error(`Failed to fetch userinfo. Status: ${userInfoResponse.status}`);
    const userInfo = await userInfoResponse.json();

    console.log(`[DIAGNOSTIC] 4. Upserting into 'members' table with vipps_sub: ${agreement.sub}...`);
    const memberResult = await client.query(
      `INSERT INTO members (vipps_sub, name, email, phone_number, birth_date, address_line1, address_line2, country)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (vipps_sub) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, updated_at = CURRENT_TIMESTAMP
       RETURNING id`,
      [
        agreement.sub, userInfo.name, userInfo.email, userInfo.phone_number, userInfo.birthdate,
        userInfo.address?.street_address, `${userInfo.address?.postal_code || ''} ${userInfo.address?.region || ''}`.trim(), userInfo.address?.country
      ]
    );
    memberId = memberResult.rows[0]?.id;
    if (!memberId) throw new Error('Failed to get memberId after upsert.');
    console.log(`[DIAGNOSTIC]    ... Member upserted successfully. memberId: ${memberId}`);

    console.log(`[DIAGNOSTIC] 5. Fetching subscription details from DB for agreementId: ${agreementId}...`);
    const subDetailsResult = await client.query(
      'SELECT status, membership_type, access_token FROM subscriptions WHERE vipps_agreement_id = $1',
      [agreementId]
    );
    if (subDetailsResult.rows.length === 0) {
      throw new Error(`Subscription record not found for agreement ${agreementId} during fulfillment.`);
    }
    const subscription = subDetailsResult.rows[0] as {
      status: string;
      membership_type: string;
      access_token: string;
    };
    const wasAlreadyActive = subscription.status === 'ACTIVE';
    console.log(
      `[DIAGNOSTIC]    ... Fetched membership type from DB: ${subscription.membership_type} (status=${subscription.status})`
    );

    console.log(`[DIAGNOSTIC] 6. Updating 'subscriptions' record for agreementId: ${agreementId}...`);
    await client.query(
      `UPDATE subscriptions 
       SET status = 'ACTIVE', 
           member_id = $1, 
           last_charged_at = CURRENT_DATE, 
           updated_at = CURRENT_TIMESTAMP
       WHERE vipps_agreement_id = $2`,
      [memberId, agreementId]
    );
    console.log('[DIAGNOSTIC]    ... Subscription updated successfully.');

    await client.query('COMMIT');
    console.log(`[SUCCESS] Transaction committed for agreement ${agreementId}.`);

    if (!wasAlreadyActive && userInfo.email) {
      shouldSendWelcome = true;
      welcomeEmail = userInfo.email;
      welcomeFirstName = firstNameFrom(userInfo.name);
      welcomeMembershipType = subscription.membership_type;
      welcomeAccessToken = subscription.access_token;
    }
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`[CRITICAL ERROR] Transaction rolled back for agreement ${agreementId}.`, error);
    throw error;
  } finally {
    client.release();
    console.log('[DIAGNOSTIC] Database client released.');
  }

  if (shouldSendWelcome && welcomeEmail && welcomeAccessToken) {
    const base = appBaseUrl();
    await sendWelcomeEmail({
      to: welcomeEmail,
      firstName: welcomeFirstName,
      membershipType: welcomeMembershipType,
      homeUrl: `${base}/`,
      logoUrl: `${base}/logo.png`,
      manageUrl: `${base}/api/auth/magic-login/${welcomeAccessToken}`,
      remindersOptInUrl: `${base}/api/reminders/opt-in?token=${encodeURIComponent(welcomeAccessToken)}`,
    });
  }

  return memberId;
}
