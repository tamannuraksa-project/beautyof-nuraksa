import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  jsonError,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';

const REPORT_ACTION_MAP: Record<string, string> = {
  daily: 'getDailyStatistics',
  weekly: 'getWeeklyStatistics',
  monthly: 'getMonthlyStatistics',
  yearly: 'getYearlyStatistics',
  revenue: 'getRevenueReport',
  visitor: 'getVisitorReport',
  camping: 'getCampingReport',
  transaction: 'getTransactionReport',
};

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const type = (searchParams.get('type') || 'daily').toLowerCase();
  const action = REPORT_ACTION_MAP[type];

  if (!action) {
    return jsonError('Tipe laporan tidak valid.', 'VALIDATION_ERROR', 400);
  }

  const res = await callAppsScript(
    action,
    {
      date_from: searchParams.get('date_from') || '',
      date_to: searchParams.get('date_to') || '',
      jenis_booking: searchParams.get('jenis_booking') || '',
      status_transaksi: searchParams.get('status_transaksi') || '',
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
