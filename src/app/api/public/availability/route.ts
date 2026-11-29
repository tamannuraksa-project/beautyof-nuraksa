import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, jsonError, parseJsonBody } from '@/lib/api/routeHelpers';
import { checkLocalRateLimit, getClientIp } from '@/lib/rateLimit';
import { campingAvailabilitySchema } from '@/lib/validation/schemas';
import type { CampingAvailabilityResult } from '@/types';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rl = checkLocalRateLimit(`avail:${clientIp}`, 30, 60_000);
  if (!rl.allowed) {
    return jsonError('Terlalu banyak permintaan pengecekan ketersediaan.', 'RATE_LIMITED', 429);
  }

  const parsed = await parseJsonBody(request, campingAvailabilitySchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript<CampingAvailabilityResult>(
    'checkCampingAvailability',
    parsed.data,
    { clientIp }
  );
  return fromAppsScriptResponse(res);
}
