import { NextResponse } from 'next/server';
import { extractRequestMeta, sendMetaCapiEvent } from '../../../lib/metaCapi.js';
import { checkRateLimit, isSameOriginRequest } from '../../../lib/rateLimit.js';
import { sanitizeEventSourceUrl } from '../../../lib/sanitize.js';

const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'Contact', 'Search']);

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
    }

    const reqMeta = extractRequestMeta(request);
    const rate = checkRateLimit({
      key: `meta-event:${reqMeta.clientIp || 'unknown'}`,
      maxRequests: 40,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { eventName, eventId, customData, fbp, fbc, eventSourceUrl } = body;
    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ error: 'Unsupported event' }, { status: 400 });
    }

    const result = await sendMetaCapiEvent({
      eventName,
      eventId,
      eventSourceUrl: sanitizeEventSourceUrl(eventSourceUrl || reqMeta.referer, 'https://www.dc-epoxy.com/'),
      customData,
      fbp: fbp || reqMeta.cookieFbp,
      fbc: fbc || reqMeta.cookieFbc,
      clientIp: reqMeta.clientIp,
      clientUserAgent: reqMeta.clientUserAgent,
    });

    // Never expose internal configuration status or Graph error bodies to browsers
    return NextResponse.json({ success: true, ok: Boolean(result?.ok || result?.skipped) });
  } catch (err) {
    console.error('Meta event route error:', err?.name || 'Error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
