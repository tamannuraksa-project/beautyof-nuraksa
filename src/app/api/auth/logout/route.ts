import { NextRequest, NextResponse } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { jsonError } from '@/lib/api/routeHelpers';
import {
  clearAdminSessionCookie,
  getRawSessionTokenFromCookie,
  verifyCsrfOrigin,
} from '@/lib/auth/session';
import { getClientIp } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return jsonError('Permintaan lintas origin tidak diizinkan.', 'CSRF_REJECTED', 403);
  }

  const clientIp = getClientIp(request);
  const sessionToken = await getRawSessionTokenFromCookie().catch(() => null);
  if (sessionToken) {
    await callAppsScript('logout', {}, { sessionToken, clientIp });
  }
  await clearAdminSessionCookie();

  return NextResponse.json({
    success: true,
    message: 'Logout berhasil.',
    data: { logged_out: true },
    error_code: null,
  });
}
