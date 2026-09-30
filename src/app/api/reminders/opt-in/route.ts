import pool from '@/lib/db';
import { NextResponse } from 'next/server';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')?.trim();

  if (!token || !UUID_RE.test(token)) {
    return NextResponse.redirect(new URL('/paamindelser?status=invalid', request.url));
  }

  try {
    const result = await pool.query(
      `UPDATE members m
       SET training_email_opt_in = true,
           updated_at = CURRENT_TIMESTAMP
       FROM subscriptions s
       WHERE s.access_token = $1
         AND s.member_id = m.id
       RETURNING m.id`,
      [token]
    );

    if (result.rows.length === 0) {
      return NextResponse.redirect(new URL('/paamindelser?status=invalid', request.url));
    }

    const success = new URL('/paamindelser', request.url);
    success.searchParams.set('status', 'ok');
    success.searchParams.set('token', token);
    return NextResponse.redirect(success);
  } catch (error) {
    console.error('[reminders/opt-in] Fejl:', error);
    return NextResponse.redirect(new URL('/paamindelser?status=error', request.url));
  }
}
