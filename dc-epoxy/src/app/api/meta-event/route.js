import { NextResponse } from 'next/server';
import { extractRequestMeta, sendMetaCapiEvent } from '../../../lib/metaCapi.js';

const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'Contact', 'Search']);

export async function POST(request) {
  try {
    const body = await request.json();
    const { eventName, eventId, customData, fbp, fbc, eventSourceUrl } = body || {};

    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ error: 'Unsupported event' }, { status: 400 });
    }

    const reqMeta = extractRequestMeta(request);
    const result = await sendMetaCapiEvent({
      eventName,
      eventId,
      eventSourceUrl: eventSourceUrl || reqMeta.referer || 'https://www.dc-epoxy.com/',
      customData: customData || {},
      fbp: fbp || reqMeta.cookieFbp,
      fbc: fbc || reqMeta.cookieFbc,
      clientIp: reqMeta.clientIp,
      clientUserAgent: reqMeta.clientUserAgent,
    });

    return NextResponse.json({ success: true, capi: result });
  } catch (err) {
    console.error('Meta event route error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
