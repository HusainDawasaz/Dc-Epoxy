import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { supabase } from '../../../lib/supabase.js';
import { extractRequestMeta, sendMetaCapiEvent } from '../../../lib/metaCapi.js';
import { normalizePhoneForMeta } from '../../../lib/hashData.js';

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function POST(request) {
  try {
    const raw = await request.json();
    const { meta, consent, ...dbPayload } = raw || {};
    const reqMeta = extractRequestMeta(request);

    // 1. Save enquiry to Supabase (excluding non-column fields: consent & meta)
    const { error: dbError } = await supabase
      .from('enquiries')
      .insert([dbPayload]);

    if (dbError) {
      console.error('Database Error:', dbError);
      return NextResponse.json({ error: dbError.message || 'Database insert failed' }, { status: 400 });
    }

    const utmSummary = meta?.utms && Object.keys(meta.utms).length > 0
      ? Object.entries(meta.utms).map(([k, v]) => `${k}=${v}`).join(', ')
      : 'Direct / Organic';
    const waDigits = normalizePhoneForMeta(dbPayload.phone);

    // 2. Send instant email alert via Resend AND server-side Meta CAPI Lead event in parallel
    const emailPromise = (async () => {
      if (!process.env.RESEND_API_KEY) return;
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'DC-EPOXY Leads <noreply@dc-epoxy.com>',
          to: process.env.ADMIN_EMAIL || 'info@dc-epoxy.com',
          subject: `New Lead: ${dbPayload.service_type || 'Quote Request'} from ${dbPayload.name}`,
          html: `
            <h2>New Website Enquiry Received</h2>
            <p><strong>Name:</strong> ${escapeHtml(dbPayload.name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(dbPayload.email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(dbPayload.phone || 'N/A')} ${waDigits ? `(<a href="https://wa.me/${waDigits}">Chat on WhatsApp</a>)` : ''}</p>
            <p><strong>Location:</strong> ${escapeHtml(dbPayload.location || 'N/A')}</p>
            <p><strong>Area Size:</strong> ${escapeHtml(dbPayload.area || 'N/A')}</p>
            <p><strong>Service:</strong> ${escapeHtml(dbPayload.service_type || 'N/A')}</p>
            <p><strong>Attribution:</strong> ${escapeHtml(utmSummary)}</p>
            <p><strong>Message:</strong><br/>${escapeHtml(dbPayload.message || 'No message provided.')}</p>
          `,
        });
      } catch (emailErr) {
        console.error('Resend email failed:', emailErr);
      }
    })();

    const capiPromise = sendMetaCapiEvent({
      eventName: 'Lead',
      eventId: meta?.eventId,
      eventSourceUrl: meta?.eventSourceUrl || reqMeta.referer || 'https://www.dc-epoxy.com/contact',
      customData: {
        content_name: dbPayload.service_type || 'Epoxy Quote Request',
        content_category: 'Epoxy Flooring',
        currency: 'AED',
      },
      userData: {
        name: dbPayload.name,
        email: dbPayload.email,
        phone: dbPayload.phone,
        location: dbPayload.location,
        country: 'ae',
      },
      fbp: meta?.fbp || reqMeta.cookieFbp,
      fbc: meta?.fbc || reqMeta.cookieFbc,
      clientIp: reqMeta.clientIp,
      clientUserAgent: reqMeta.clientUserAgent,
    });

    await Promise.allSettled([emailPromise, capiPromise]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Enquiry API route error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
