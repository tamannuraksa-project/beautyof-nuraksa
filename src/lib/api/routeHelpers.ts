import { NextRequest, NextResponse } from 'next/server';
import type { ZodSchema } from 'zod';
import { getAuthenticatedAdmin, verifyCsrfOrigin } from '@/lib/auth/session';
import { getClientIp } from '@/lib/rateLimit';
import type { AdminUser, ApiResponse } from '@/types';

const ERROR_STATUS_MAP: Record<string, number> = {
  VALIDATION_ERROR: 400,
  INVALID_REQUEST: 400,
  INVALID_JSON: 400,
  INVALID_QR_FORMAT: 400,
  INVALID_QR_TOKEN: 400,
  INSUFFICIENT_CASH: 400,
  UNAUTHORIZED: 401,
  INVALID_CREDENTIALS: 401,
  UNAUTHORIZED_SIGNATURE: 401,
  REQUEST_EXPIRED: 401,
  FORBIDDEN: 403,
  ACCOUNT_INACTIVE: 403,
  FORBIDDEN_SELF_DEMOTE: 403,
  FORBIDDEN_SELF_DEACTIVATE: 403,
  VERIFICATION_FAILED: 403,
  NOT_FOUND: 404,
  DUPLICATE_USERNAME: 409,
  ALREADY_PAID: 409,
  ALREADY_CHECKED_IN: 409,
  ALREADY_CONFIRMED: 409,
  ALREADY_CANCELLED: 409,
  CAPACITY_EXCEEDED: 409,
  CAPACITY_UNAVAILABLE: 409,
  PAYMENT_REQUIRED: 402,
  BOOKING_EXPIRED: 410,
  BOOKING_CANCELLED: 410,
  CAMPING_UNCONFIGURED: 503,
  RATE_LIMITED: 429,
  REPLAY_DETECTED: 409,
  BACKEND_NOT_CONFIGURED: 503,
  BACKEND_TIMEOUT: 504,
  BACKEND_UNREACHABLE: 502,
};

export function jsonError(message: string, errorCode: string, status?: number) {
  const httpStatus = status ?? ERROR_STATUS_MAP[errorCode] ?? 500;
  return NextResponse.json<ApiResponse<null>>(
    {
      success: false,
      message,
      data: null,
      error_code: errorCode,
    },
    { status: httpStatus }
  );
}

export function fromAppsScriptResponse<T>(res: ApiResponse<T>) {
  if (res.success) {
    return NextResponse.json(res, { status: 200 });
  }
  const code = res.error_code || 'BACKEND_ERROR';
  const status = ERROR_STATUS_MAP[code] ?? 400;
  return NextResponse.json(res, { status });
}

export async function parseJsonBody<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return {
      ok: false,
      response: jsonError('Body JSON tidak valid.', 'INVALID_JSON', 400),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Data masukan tidak valid.';
    return {
      ok: false,
      response: jsonError(firstIssue, 'VALIDATION_ERROR', 400),
    };
  }
  return { ok: true, data: parsed.data };
}

export async function requireAdminRouteContext(
  request: NextRequest,
  options?: { superAdminOnly?: boolean; verifyCsrf?: boolean }
): Promise<
  | { ok: true; sessionToken: string; admin: AdminUser; clientIp: string }
  | { ok: false; response: NextResponse }
> {
  if (options?.verifyCsrf !== false && !verifyCsrfOrigin(request)) {
    return {
      ok: false,
      response: jsonError('Permintaan lintas origin tidak diizinkan.', 'CSRF_REJECTED', 403),
    };
  }

  let auth: { sessionToken: string; admin: AdminUser } | null = null;
  try {
    auth = await getAuthenticatedAdmin();
  } catch {
    return {
      ok: false,
      response: jsonError('Konfigurasi sesi server belum lengkap.', 'SERVER_CONFIG_ERROR', 500),
    };
  }

  if (!auth) {
    return {
      ok: false,
      response: jsonError('Sesi admin tidak valid atau telah berakhir.', 'UNAUTHORIZED', 401),
    };
  }

  if (options?.superAdminOnly && auth.admin.role !== 'SUPER_ADMIN') {
    return {
      ok: false,
      response: jsonError('Akses ditolak. Fitur ini khusus Super Admin.', 'FORBIDDEN', 403),
    };
  }

  return {
    ok: true,
    sessionToken: auth.sessionToken,
    admin: auth.admin,
    clientIp: getClientIp(request),
  };
}
