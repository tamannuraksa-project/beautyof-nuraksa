import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, jsonError, parseJsonBody } from '@/lib/api/routeHelpers';
import { checkLocalRateLimit, getClientIp } from '@/lib/rateLimit';
import { campingBookingSchema } from '@/lib/validation/schemas';
import type { CampingBookingCreatedResult } from '@/types';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rl = checkLocalRateLimit(`camping:${clientIp}`, 12, 300_000);
  if (!rl.allowed) {
    return jsonError('Terlalu banyak percobaan reservasi camping. Silakan tunggu sebentar.', 'RATE_LIMITED', 429);
  }

  const parsed = await parseJsonBody(request, campingBookingSchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript<CampingBookingCreatedResult>(
    'createCampingBooking',
    parsed.data,
    { clientIp }
  );
  return fromAppsScriptResponse(res);
}
