import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, jsonError, parseJsonBody } from '@/lib/api/routeHelpers';
import { checkLocalRateLimit, getClientIp } from '@/lib/rateLimit';
import { checkBookingSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rl = checkLocalRateLimit(`check:${clientIp}`, 20, 300_000);
  if (!rl.allowed) {
    return jsonError('Terlalu banyak percobaan cek booking. Silakan tunggu sebentar.', 'RATE_LIMITED', 429);
  }

  const parsed = await parseJsonBody(request, checkBookingSchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript('checkBookingPublic', parsed.data, { clientIp });
  return fromAppsScriptResponse(res);
}
