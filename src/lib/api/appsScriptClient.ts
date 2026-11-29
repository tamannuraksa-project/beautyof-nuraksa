import crypto from 'node:crypto';
import type { ApiResponse } from '@/types';

if (typeof window !== 'undefined') {
  throw new Error('appsScriptClient hanya boleh dijalankan di sisi server.');
}

interface CallAppsScriptOptions {
  sessionToken?: string;
  clientIp?: string;
  timeoutMs?: number;
}

export async function callAppsScript<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
  options: CallAppsScriptOptions = {}
): Promise<ApiResponse<T>> {
  const url = process.env.APPS_SCRIPT_URL?.trim();
  const secret = process.env.APPS_SCRIPT_HMAC_SECRET?.trim();

  if (!url || !secret || url.includes('REPLACE_WITH_DEPLOYMENT_ID')) {
    return {
      success: false,
      message: 'Konfigurasi backend Apps Script belum diatur pada environment server.',
      data: null,
      error_code: 'BACKEND_NOT_CONFIGURED',
    };
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomUUID();
  const sessionToken = options.sessionToken || '';
  const payloadStr = JSON.stringify(payload ?? {});
  const signingBase = [action, String(timestamp), nonce, sessionToken, payloadStr].join('\n');

  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingBase, 'utf8')
    .digest('hex');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 25000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action,
        timestamp,
        nonce,
        session_token: sessionToken,
        client_ip: options.clientIp || 'unknown',
        payload_str: payloadStr,
        signature,
      }),
      redirect: 'follow',
      cache: 'no-store',
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: ApiResponse<T>;
    try {
      parsed = JSON.parse(rawText) as ApiResponse<T>;
    } catch {
      return {
        success: false,
        message: 'Respons backend tidak berformat JSON yang valid.',
        data: null,
        error_code: 'INVALID_BACKEND_RESPONSE',
      };
    }

    return parsed;
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      success: false,
      message: isAbort
        ? 'Koneksi ke layanan backend melebihi batas waktu.'
        : 'Gagal terhubung ke layanan backend.',
      data: null,
      error_code: isAbort ? 'BACKEND_TIMEOUT' : 'BACKEND_UNREACHABLE',
    };
  } finally {
    clearTimeout(timeout);
  }
}
