import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, requireAdminRouteContext } from '@/lib/api/routeHelpers';

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const res = await callAppsScript(
    'listVisitors',
    {
      search: searchParams.get('search') || '',
      page: Number(searchParams.get('page') || '1'),
      limit: Number(searchParams.get('limit') || '20'),
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
