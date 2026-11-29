import { NextRequest } from 'next/server';
import { z } from 'zod';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';
import { cashPaymentSchema } from '@/lib/validation/schemas';

const prepareSchema = z.object({
  mode: z.literal('prepare'),
  booking_code: z.string().trim().min(4).max(40),
});

const confirmWrapperSchema = z.object({
  mode: z.literal('confirm').optional(),
  booking_code: cashPaymentSchema.shape.booking_code,
  uang_diterima: cashPaymentSchema.shape.uang_diterima,
  catatan: cashPaymentSchema.shape.catatan,
});

const paymentPostSchema = z.union([prepareSchema, confirmWrapperSchema]);

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const detailCode = searchParams.get('booking_code');
  const transaksiId = searchParams.get('transaksi_id');

  if (detailCode && searchParams.get('detail') === '1') {
    const res = await callAppsScript(
      'getPaymentDetail',
      { booking_code: detailCode, transaksi_id: transaksiId || '' },
      { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
    );
    return fromAppsScriptResponse(res);
  }

  const res = await callAppsScript(
    'listTransactions',
    {
      date_from: searchParams.get('date_from') || '',
      date_to: searchParams.get('date_to') || '',
      jenis_booking: searchParams.get('jenis_booking') || '',
      status_transaksi: searchParams.get('status_transaksi') || '',
      search: searchParams.get('search') || '',
      page: Number(searchParams.get('page') || '1'),
      limit: Number(searchParams.get('limit') || '20'),
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}

export async function POST(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request);
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, paymentPostSchema);
  if (!parsed.ok) return parsed.response;

  if (parsed.data.mode === 'prepare') {
    const res = await callAppsScript(
      'createCashPayment',
      { booking_code: parsed.data.booking_code },
      { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
    );
    return fromAppsScriptResponse(res);
  }

  const res = await callAppsScript(
    'confirmCashPayment',
    {
      booking_code: parsed.data.booking_code,
      uang_diterima: parsed.data.uang_diterima,
      catatan: parsed.data.catatan || '',
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
