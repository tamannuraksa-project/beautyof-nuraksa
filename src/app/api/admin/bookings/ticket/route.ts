import { NextRequest } from 'next/server';
import { z } from 'zod';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';

const ticketActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('checkin'),
    booking_code: z.string().trim().min(4),
    qr_token: z.string().trim().optional(),
  }),
  z.object({
    action: z.literal('cancel'),
    booking_id: z.string().trim().min(4),
    alasan: z.string().trim().min(3, 'Alasan pembatalan wajib diisi.').max(250),
  }),
]);

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const { searchParams } = new URL(request.url);
  const res = await callAppsScript(
    'listTicketBookings',
    {
      date_from: searchParams.get('date_from') || '',
      date_to: searchParams.get('date_to') || '',
      status_booking: searchParams.get('status_booking') || '',
      status_pembayaran: searchParams.get('status_pembayaran') || '',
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

  const parsed = await parseJsonBody(request, ticketActionSchema);
  if (!parsed.ok) return parsed.response;

  if (parsed.data.action === 'checkin') {
    const res = await callAppsScript(
      'checkInTicketBooking',
      {
        booking_code: parsed.data.booking_code,
        qr_token: parsed.data.qr_token || '',
      },
      { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
    );
    return fromAppsScriptResponse(res);
  }

  const res = await callAppsScript(
    'cancelTicketBooking',
    {
      booking_id: parsed.data.booking_id,
      alasan: parsed.data.alasan,
    },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
