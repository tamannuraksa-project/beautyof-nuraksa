import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest } from 'next/server';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import {
  fromAppsScriptResponse,
  parseJsonBody,
  requireAdminRouteContext,
} from '@/lib/api/routeHelpers';
import { normalizeImageUrl } from '@/lib/media/imageUrl';
import { galleryManageSchema } from '@/lib/validation/schemas';

export async function GET(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { verifyCsrf: false });
  if (!ctx.ok) return ctx.response;

  const res = await callAppsScript('listGallery', {}, {
    sessionToken: ctx.sessionToken,
    clientIp: ctx.clientIp,
  });
  return fromAppsScriptResponse(res);
}

export async function POST(request: NextRequest) {
  const ctx = await requireAdminRouteContext(request, { superAdminOnly: true });
  if (!ctx.ok) return ctx.response;

  const parsed = await parseJsonBody(request, galleryManageSchema);
  if (!parsed.ok) return parsed.response;

  const payload =
    parsed.data.operation === 'DELETE'
      ? parsed.data
      : {
          ...parsed.data,
          image_url: normalizeImageUrl(parsed.data.image_url),
        };

  const res = await callAppsScript('manageGallery', payload, {
    sessionToken: ctx.sessionToken,
    clientIp: ctx.clientIp,
  });
  if (res.success) {
    revalidateTag('website-content');
    revalidatePath('/', 'layout');
  }
  return fromAppsScriptResponse(res);
}
