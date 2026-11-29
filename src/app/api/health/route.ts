import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Frontend API Tahura Nuraksa aktif.',
    data: {
      timezone: 'Asia/Makassar',
      backendConfigured: Boolean(
        process.env.APPS_SCRIPT_URL &&
          !process.env.APPS_SCRIPT_URL.includes('REPLACE_WITH_DEPLOYMENT_ID') &&
          process.env.APPS_SCRIPT_HMAC_SECRET
      ),
    },
    error_code: null,
  });
}
