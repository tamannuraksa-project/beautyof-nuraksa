import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import type { AdminUser } from '@/types';

const SESSION_COOKIE_NAME = 'tnx_admin_session';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 6; // 6 jam, selaras CacheService GAS

function getCookieSecret(): string {
  const secret = process.env.SESSION_COOKIE_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_COOKIE_SECRET belum dikonfigurasi dengan benar.');
  }
  return secret;
}

function signSessionId(sessionToken: string): string {
  const hmac = crypto
    .createHmac('sha256', getCookieSecret())
    .update(sessionToken, 'utf8')
    .digest('hex');
  return `${sessionToken}.${hmac}`;
}

function verifySignedCookieValue(cookieValue: string): string | null {
  const lastDot = cookieValue.lastIndexOf('.');
  if (lastDot <= 0) return null;
  const sessionToken = cookieValue.slice(0, lastDot);
  const providedSig = cookieValue.slice(lastDot + 1);
  if (!sessionToken || !providedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getCookieSecret())
      .update(sessionToken, 'utf8')
      .digest('hex');
    const a = Buffer.from(providedSig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length) return null;
    return crypto.timingSafeEqual(a, b) ? sessionToken : null;
  } catch {
    return null;
  }
}

export async function setAdminSessionCookie(sessionToken: string): Promise<void> {
  const cookieStore = await cookies();
  const signed = signSessionId(sessionToken);
  cookieStore.set(SESSION_COOKIE_NAME, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getRawSessionTokenFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifySignedCookieValue(raw);
}

export async function getAuthenticatedAdmin(): Promise<{
  sessionToken: string;
  admin: AdminUser;
} | null> {
  const sessionToken = await getRawSessionTokenFromCookie();
  if (!sessionToken) return null;

  const res = await callAppsScript<{ admin: AdminUser }>('validateSession', {}, { sessionToken });
  if (!res.success || !res.data?.admin) {
    return null;
  }
  return { sessionToken, admin: res.data.admin };
}

/**
 * Validasi tambahan CSRF untuk request mutasi dengan memeriksa Origin/Referer
 * agar cocok dengan Host server atau NEXT_PUBLIC_APP_URL.
 */
export function verifyCsrfOrigin(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const host = request.headers.get('host');

  if (!origin && !referer) {
    return false;
  }

  const allowedOrigins = new Set<string>();
  if (host) {
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
  }
  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_APP_URL).origin);
    } catch {
      // abaikan URL invalid
    }
  }

  if (origin) {
    return allowedOrigins.has(origin);
  }
  if (referer) {
    try {
      return allowedOrigins.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
}
