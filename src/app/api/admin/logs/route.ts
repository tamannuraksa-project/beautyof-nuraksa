import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, requireAdminRouteContext } from '@/lib/api/routeHelpers';

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, {
    superAdminOnly: true,
    verifyCsrf: false,
  });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const res = await callAppsScript(
    'getActivityLogs',
    {
      modul: searchParams.get('modul') || '',
      admin_id: searchParams.get('admin_id') || '',
      date_from: searchParams.get('date_from') || '',
      date_to: searchParams.get('date_to') || '',
      search: searchParams.get('search') || '',
      page: Number(searchParams.get('page') || '1'),
      limit: Number(searchParams.get('limit') || '25'),
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
