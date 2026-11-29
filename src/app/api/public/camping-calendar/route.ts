import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, jsonError } from '@/lib/api/routeHelpers';
import { checkLocalRateLimit, getClientIp } from '@/lib/rateLimit';

export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rl = checkLocalRateLimit(`camp-cal:${clientIp}`, 30, 60_000);
  if (!rl.allowed) {
    return jsonError('Terlalu banyak permintaan kalender.', 'RATE_LIMITED', 429);
  }

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get('start_date') || '';
  const days = Number(searchParams.get('days') || '14');

  const res = await callAppsScript(
    'getCampingCalendar',
    { start_date: startDate, days: Math.min(Math.max(days, 1), 31) },
    { clientIp }
  );
  return fromAppsScriptResponse(res);
}
