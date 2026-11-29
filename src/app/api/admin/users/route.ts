import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';
import {
  adminCreateSchema,
  adminUpdateSchema,
  changePasswordSchema,
} from '@/lib/validation/schemas';

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, {
    superAdminOnly: true,
    verifyCsrf: false,
  });
  if (!ctx.ok) return ctx.response;

  const res = await callAppsScript('listAdmins', {}, {
    sessionToken: ctx.sessionToken,
    clientIp: ctx.clientIp,
  });
  return fromAppsScriptResponse(res);
}

export async function POST(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { superAdminOnly: true });
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, adminCreateSchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript('createAdmin', parsed.data, {
    sessionToken: ctx.sessionToken,
    clientIp: ctx.clientIp,
  });
  return fromAppsScriptResponse(res);
}

export async function PATCH(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get('mode') === 'password') {
    const ctx = await requireAdminRouteContext(request);
    if (!ctx.ok) return ctx.response;
    const parsed = await parseJsonBody(request, changePasswordSchema);
    if (!parsed.ok) return parsed.response;
    const res = await callAppsScript('changePassword', parsed.data, {
      sessionToken: ctx.sessionToken,
      clientIp: ctx.clientIp,
    });
    return fromAppsScriptResponse(res);
  }

  const ctx = await requireAdminRouteContext(request, { superAdminOnly: true });
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, adminUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const res = await callAppsScript('updateAdmin', parsed.data, {
    sessionToken: ctx.sessionToken,
    clientIp: ctx.clientIp,
  });
  return fromAppsScriptResponse(res);
}
