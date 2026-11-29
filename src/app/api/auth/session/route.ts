import { NextResponse } from 'next/server';
import { jsonError } from '@/lib/api/routeHelpers';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export async function GET() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (!auth) {
      return jsonError('Tidak ada sesi aktif.', 'UNAUTHORIZED', 401);
    }
    return NextResponse.json({
      success: true,
      message: 'Sesi aktif.',
      data: { admin: auth.admin },
      error_code: null,
    });
  } catch {
    return jsonError('Konfigurasi sesi server belum lengkap.', 'SERVER_CONFIG_ERROR', 500);
  }
}
