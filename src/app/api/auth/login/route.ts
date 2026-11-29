import { NextRequest, NextResponse } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, jsonError, parseJsonBody } from '@/lib/api/routeHelpers';
import { setAdminSessionCookie, verifyCsrfOrigin } from '@/lib/auth/session';
import { checkLocalRateLimit, getClientIp } from '@/lib/rateLimit';
import { loginSchema } from '@/lib/validation/schemas';
import type { AdminUser } from '@/types';

interface LoginResult {
  session_token: string;
  expires_in_seconds: number;
  admin: AdminUser;
}

export async function POST(request: NextRequest) {
  if (!verifyCsrfOrigin(request)) {
    return jsonError('Permintaan lintas origin tidak diizinkan.', 'CSRF_REJECTED', 403);
  }

  const clientIp = getClientIp(request);
  const rl = checkLocalRateLimit(`login:${clientIp}`, 10, 300_000);
  if (!rl.allowed) {
    return jsonError('Terlalu banyak percobaan login. Silakan tunggu beberapa menit.', 'RATE_LIMITED', 429);
  }

  const parsed = await parseJsonBody(request, loginSchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript<LoginResult>('login', parsed.data, { clientIp });
  if (!res.success || !res.data?.session_token) {
    return fromAppsScriptResponse(res);
  }

  try {
    await setAdminSessionCookie(res.data.session_token);
  } catch {
    return jsonError('Konfigurasi cookie sesi server belum lengkap.', 'SERVER_CONFIG_ERROR', 500);
  }

  // Jangan kirim session_token mentah ke browser; browser hanya memakai HttpOnly cookie
  return NextResponse.json({
    success: true,
    message: 'Login berhasil.',
    data: {
      admin: res.data.admin,
    },
    error_code: null,
  });
}
