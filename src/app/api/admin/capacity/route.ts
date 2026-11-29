import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';
import { campingCapacityActionSchema } from '@/lib/validation/schemas';

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const res = await callAppsScript(
    'getCampingCapacity',
    {
      start_date: searchParams.get('start_date') || '',
      days: Number(searchParams.get('days') || '31'),
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}

export async function POST(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { superAdminOnly: true });
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, campingCapacityActionSchema);
  if (!parsed.ok) return parsed.response;

  if (parsed.data.action === 'update_capacity') {
    const res = await callAppsScript(
      'updateCampingCapacity',
      {
        kapasitas_default: parsed.data.kapasitas_default,
        tanggal: parsed.data.tanggal,
        kapasitas_total: parsed.data.kapasitas_total,
      },
      { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
    );
    return fromAppsScriptResponse(res);
  }

  if (parsed.data.action === 'close_date') {
    const res = await callAppsScript(
      'closeCampingDate',
      {
        tanggal: parsed.data.tanggal,
        alasan_penutupan: parsed.data.alasan_penutupan || '',
      },
      { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
    );
    return fromAppsScriptResponse(res);
  }

  const res = await callAppsScript(
    'reopenCampingDate',
    { tanggal: parsed.data.tanggal },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
