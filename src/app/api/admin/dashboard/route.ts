import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, requireAdminRouteContext } from '@/lib/api/routeHelpers';
import type { DashboardStatistics } from '@/types';

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const res = await callAppsScript<DashboardStatistics>(
    'getDashboardStatistics',
    {
      date_from: searchParams.get('date_from') || '',
      date_to: searchParams.get('date_to') || '',
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
