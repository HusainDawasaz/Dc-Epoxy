import crypto from 'crypto';
import { DEFAULT_META_PIXEL_ID, normalizeCityForMeta, normalizePhoneForMeta } from './hashData.js';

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

export function extractRequestMeta(request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const realIp = request.headers.get('x-real-ip') || '';
  const clientIp = (forwarded.split(',')[0] || realIp || '').trim() || undefined;
  const clientUserAgent = request.headers.get('user-agent') || undefined;
  const referer = request.headers.get('referer') || undefined;
  const cookieFbp = request.cookies?.get?.('_fbp')?.value || undefined;
  const cookieFbc = request.cookies?.get?.('_fbc')?.value || undefined;

  return { clientIp, clientUserAgent, referer, cookieFbp, cookieFbc };
}

/**
 * Send a deduplicated server-side Conversions API (CAPI) event to Meta Graph API v22.0.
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
  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || DEFAULT_META_PIXEL_ID;
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN || process.env.FB_CAPI_ACCESS_TOKEN;

  if (!accessToken) {
    return { skipped: true, reason: 'META_CAPI_ACCESS_TOKEN not configured' };
  }

  const { firstName, lastName } = splitName(userData.name);
  const em = sha256Server(userData.email);
  const normalizedPhone = normalizePhoneForMeta(userData.phone);
  const ph = sha256Server(normalizedPhone);
  const fn = sha256Server(firstName || userData.firstName);
  const ln = sha256Server(lastName || userData.lastName);
  const ct = sha256Server(normalizeCityForMeta(userData.city || userData.location));
  const country = sha256Server(userData.country || 'ae');
  const externalId = em || ph;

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
    ...(fbp ? { fbp } : {}),
    ...(fbc ? { fbc } : {}),
  };

  const eventPayload = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: 'website',
    ...(eventId ? { event_id: eventId } : {}),
    ...(eventSourceUrl ? { event_source_url: eventSourceUrl } : {}),
    user_data: formattedUserData,
    ...(customData && Object.keys(customData).length > 0 ? { custom_data: customData } : {}),
  };

  const body = {
    data: [eventPayload],
    ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/v22.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(4500),
      }
    );

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('Meta CAPI error:', res.status, json);
      return { ok: false, status: res.status, error: json };
    }
    return { ok: true, result: json };
  } catch (err) {
    console.error('Meta CAPI request failed:', err?.message || err);
    return { ok: false, error: err?.message || 'Fetch error' };
  }
}
