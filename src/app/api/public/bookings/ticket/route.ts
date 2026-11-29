import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse, jsonError, parseJsonBody } from '@/lib/api/routeHelpers';
import { checkLocalRateLimit, getClientIp } from '@/lib/rateLimit';
import { ticketBookingSchema } from '@/lib/validation/schemas';
import type { TicketBookingCreatedResult } from '@/types';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rl = checkLocalRateLimit(`ticket:${clientIp}`, 12, 300_000);
  if (!rl.allowed) {
    return jsonError('Terlalu banyak percobaan pemesanan tiket. Silakan tunggu sebentar.', 'RATE_LIMITED', 429);
  }

  const parsed = await parseJsonBody(request, ticketBookingSchema);
  if (!parsed.ok) return parsed.response;

  const {
    kategori_pengunjung,
    provinsi_asal,
    kabupaten_kota,
    negara_asal,
    alamat,
    catatan,
    ...rest
  } = parsed.data;

  const metaParts: string[] = [];
  if (kategori_pengunjung === 'DOMESTIK') {
    metaParts.push('Kategori: Domestik');
    if (provinsi_asal) metaParts.push(`Prov: ${provinsi_asal}`);
    if (kabupaten_kota) metaParts.push(`Kab/Kota: ${kabupaten_kota}`);
    if (alamat) metaParts.push(`Alamat: ${alamat}`);
  } else if (kategori_pengunjung === 'MANCANEGARA') {
    metaParts.push('Kategori: Mancanegara');
    if (negara_asal) metaParts.push(`Negara: ${negara_asal}`);
    if (alamat) metaParts.push(`Alamat: ${alamat}`);
  }

  const combinedCatatan = [
    metaParts.length > 0 ? `[${metaParts.join(' | ')}]` : '',
    catatan || '',
  ]
    .filter(Boolean)
    .join(' ')
    .slice(0, 300);

  const res = await callAppsScript<TicketBookingCreatedResult>(
    'createTicketBooking',
    {
      ...rest,
      nomor_whatsapp: rest.nomor_whatsapp || '',
      catatan: combinedCatatan,
    },
    { clientIp }
  );
  return fromAppsScriptResponse(res);
}
