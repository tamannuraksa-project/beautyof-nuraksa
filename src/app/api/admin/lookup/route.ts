import { NextRequest } from 'next/server';
import { z } from 'zod';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';

const lookupSchema = z.object({
  code_or_qr: z.string().trim().min(4, 'Masukkan kode booking atau hasil pindai QR.').max(256),
});

export async function POST(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request);
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, lookupSchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript(
    'lookupBookingAdmin',
    { code_or_qr: parsed.data.code_or_qr },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  return fromAppsScriptResponse(res);
}
