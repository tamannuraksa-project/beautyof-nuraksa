import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest } from 'next/server';
import { z } from 'zod';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';
import { normalizeImageUrl } from '@/lib/media/imageUrl';

const settingsPatchSchema = z.object({
  settings: z.record(z.string(), z.union([z.string(), z.number()])),
});

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const res = await callAppsScript('getSettings', {}, {
    sessionToken: ctx.sessionToken,
    clientIp: ctx.clientIp,
  });
  return fromAppsScriptResponse(res);
}

export async function PATCH(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { superAdminOnly: true });
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, settingsPatchSchema);
  if (!parsed.ok) return parsed.response;

  const sanitizedSettings = { ...parsed.data.settings };
  if (typeof sanitizedSettings.hero_image_url === 'string') {
    sanitizedSettings.hero_image_url = normalizeImageUrl(sanitizedSettings.hero_image_url);
  }

  const res = await callAppsScript(
    'updateSettings',
    { settings: sanitizedSettings },
    { sessionToken: ctx.sessionToken, clientIp: ctx.clientIp }
  );
  if (res.success) {
    revalidateTag('website-content');
    revalidatePath('/', 'layout');
  }
  return fromAppsScriptResponse(res);
}
