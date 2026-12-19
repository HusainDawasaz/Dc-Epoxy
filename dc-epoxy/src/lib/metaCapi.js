import crypto from 'crypto';
import { DEFAULT_META_PIXEL_ID, normalizeCityForMeta, normalizePhoneForMeta } from './hashData.js';
import { sanitizeEventSourceUrl, sanitizePixelId } from './sanitize.js';

function sha256Server(value) {
  const clean = String(value || '').trim().toLowerCase();
  if (!clean) return undefined;
  return crypto.createHash('sha256').update(clean).digest('hex');
}

function splitName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ') || '',
  };
}

function sanitizeCustomData(customData) {
  if (!customData || typeof customData !== 'object' || Array.isArray(customData)) return {};
  const allowedKeys = new Set([
    'content_name',
    'content_category',
    'content_type',
    'currency',
    'value',
    'page_path',
    'method',
    'search_string',
  ]);
  const out = {};
  for (const [k, v] of Object.entries(customData)) {
    if (!allowedKeys.has(k)) continue;
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10000000) {
      out[k] = v;
    } else if (typeof v === 'string') {
      out[k] = v.trim().slice(0, 120);
    }
  }
  return out;
}

export function extractRequestMeta(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const realIp = request.headers.get('x-real-ip') || '';
  const clientIp = (forwarded.split(',')[0] || realIp || '').trim().slice(0, 64) || undefined;
  const clientUserAgent = (request.headers.get('user-agent') || '').slice(0, 400) || undefined;
  const referer = request.headers.get('referer') || undefined;
  const cookieFbp = (request.cookies?.get?.('_fbp')?.value || '').slice(0, 120) || undefined;
  const cookieFbc = (request.cookies?.get?.('_fbc')?.value || '').slice(0, 520) || undefined;

  return { clientIp, clientUserAgent, referer, cookieFbp, cookieFbc };
}

/**
 * Send a deduplicated server-side Conversions API (CAPI) event to Meta Graph API v22.0.
 * Passes access_token inside the POST body (never in URL query string) to avoid log leakage.
 */
export async function sendMetaCapiEvent({
  eventName,
  eventId,
  eventSourceUrl,
  customData = {},
  userData = {},
  fbp,
  fbc,
  clientIp,
  clientUserAgent,
}) {
  const pixelId = sanitizePixelId(
    process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || DEFAULT_META_PIXEL_ID,
    DEFAULT_META_PIXEL_ID
  );
  const accessToken = (process.env.META_CAPI_ACCESS_TOKEN || process.env.FB_CAPI_ACCESS_TOKEN || '').trim();

  if (!accessToken || !pixelId) {
    return { skipped: true };
  }

  const { firstName, lastName } = splitName(userData.name);
  const em = sha256Server(userData.email);
  const normalizedPhone = normalizePhoneForMeta(userData.phone).slice(0, 16);
  const ph = sha256Server(normalizedPhone);
  const fn = sha256Server(firstName || userData.firstName);
  const ln = sha256Server(lastName || userData.lastName);
  const ct = sha256Server(normalizeCityForMeta(userData.city || userData.location));
  const country = sha256Server(userData.country || 'ae');
  const externalId = em || ph;

  const cleanEventId = typeof eventId === 'string' && /^[a-zA-Z0-9_-]{4,80}$/.test(eventId) ? eventId : undefined;
  const cleanFbp = typeof fbp === 'string' && /^fb\.\d\.\d{10,}\.[a-zA-Z0-9_-]{1,64}$/.test(fbp) ? fbp : undefined;
  const cleanFbc = typeof fbc === 'string' && /^fb\.\d\.\d{10,}\.[a-zA-Z0-9_-]{1,500}$/.test(fbc) ? fbc : undefined;
  const safeSourceUrl = sanitizeEventSourceUrl(eventSourceUrl);
  const cleanCustomData = sanitizeCustomData(customData);

  const formattedUserData = {
    ...(em ? { em: [em] } : {}),
    ...(ph ? { ph: [ph] } : {}),
    ...(fn ? { fn: [fn] } : {}),
    ...(ln ? { ln: [ln] } : {}),
    ...(ct ? { ct: [ct] } : {}),
    ...(country ? { country: [country] } : {}),
    ...(externalId ? { external_id: [externalId] } : {}),
    ...(clientIp ? { client_ip_address: clientIp } : {}),
    ...(clientUserAgent ? { client_user_agent: clientUserAgent } : {}),
    ...(cleanFbp ? { fbp: cleanFbp } : {}),
    ...(cleanFbc ? { fbc: cleanFbc } : {}),
  };

  const eventPayload = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: 'website',
    ...(cleanEventId ? { event_id: cleanEventId } : {}),
    event_source_url: safeSourceUrl,
    user_data: formattedUserData,
    ...(Object.keys(cleanCustomData).length > 0 ? { custom_data: cleanCustomData } : {}),
  };

  const body = {
    data: [eventPayload],
    access_token: accessToken,
    ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v22.0/${encodeURIComponent(pixelId)}/events`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(4500),
      }
    );

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('Meta CAPI request rejected:', res.status, json?.error?.code || 'unknown');
      return { ok: false };
    }
    return { ok: true, eventsReceived: Number(json?.events_received || 0) };
  } catch (err) {
    console.error('Meta CAPI fetch failed:', err?.name || 'Error');
    return { ok: false };
  }
}
