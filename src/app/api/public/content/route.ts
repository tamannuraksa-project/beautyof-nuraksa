import { callAppsScript } from '@/lib/api/appsScriptClient';
import { fromAppsScriptResponse } from '@/lib/api/routeHelpers';
import type { WebsiteContentData } from '@/types';

export async function GET() {
  const res = await callAppsScript<WebsiteContentData>('getWebsiteContent', {});
  return fromAppsScriptResponse(res);
}
