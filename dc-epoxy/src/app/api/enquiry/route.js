import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createServerSupabase } from '../../../lib/supabaseServer.js';
import { extractRequestMeta, sendMetaCapiEvent } from '../../../lib/metaCapi.js';
import { normalizePhoneForMeta } from '../../../lib/hashData.js';
import { checkRateLimit, isSameOriginRequest } from '../../../lib/rateLimit.js';
import {
  escapeHtml,
  isValidEmail,
  isValidServiceSlug,
  sanitizeEventSourceUrl,
  stripHeaderInjection,
} from '../../../lib/sanitize.js';

async function verifyTurnstile(token, remoteIp) {
  const secret = (process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) return true; // Optional: activate simply by adding TURNSTILE_SECRET_KEY in Vercel
  if (!token || typeof token !== 'string') return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret,
        response: token.slice(0, 2048),
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      }),
      signal: AbortSignal.timeout(4000),
    });
    const data = await res.json().catch(() => ({}));
    return Boolean(data?.success);
  } catch {
    return false;
  }
}

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
    }

    const reqMeta = extractRequestMeta(request);
    const rate = checkRateLimit({
      key: `enquiry:${reqMeta.clientIp || 'unknown'}`,
      maxRequests: 6,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a minute or WhatsApp us on +971 55 304 4852.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
      );
    }

    const raw = await request.json().catch(() => null);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    // Silent honeypot check for automated spam bots
    if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
      return NextResponse.json({ success: true });
    }

    const turnstileOk = await verifyTurnstile(raw.turnstileToken, reqMeta.clientIp);
    if (!turnstileOk) {
      return NextResponse.json({ error: 'Security verification failed. Please refresh and try again.' }, { status: 400 });
    }

    // Strict allowlist parsing & validation (prevents mass assignment)
    const name = String(raw.name || '').trim().slice(0, 120);
    const email = String(raw.email || '').trim().toLowerCase().slice(0, 254);
    const phone = String(raw.phone || '').trim().slice(0, 32);
    const location = String(raw.location || '').trim().slice(0, 120);
    const area = String(raw.area || '').trim().slice(0, 80);
    const service_type = isValidServiceSlug(raw.service_type);
    const message = String(raw.message || '').trim().slice(0, 2000);
    const consent = raw.consent === true;

    if (name.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!phone || normalizePhoneForMeta(phone).length < 7) {
      return NextResponse.json({ error: 'Please enter a valid phone or WhatsApp number.' }, { status: 400 });
    }
    if (!consent) {
      return NextResponse.json({ error: 'Please confirm consent so we can respond to your enquiry.' }, { status: 400 });
    }

    const dbPayload = { name, email, phone, location, area, service_type, message };
    const supabase = createServerSupabase({ useServiceRole: false });
    if (!supabase) {
      console.error('Supabase public env not configured on server.');
      return NextResponse.json({ error: 'Enquiry service temporarily unavailable. Please WhatsApp +971 55 304 4852.' }, { status: 503 });
    }

    const { error: dbError } = await supabase.from('enquiries').insert([dbPayload]);
    if (dbError) {
      console.error('Enquiry insert failed:', dbError.code || 'unknown');
      return NextResponse.json({ error: 'Could not save your enquiry right now. Please try again or WhatsApp +971 55 304 4852.' }, { status: 500 });
    }

    const meta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {};
    const utmEntries =
      meta.utms && typeof meta.utms === 'object' && !Array.isArray(meta.utms)
        ? Object.entries(meta.utms)
            .filter(([k, v]) => /^(utm_source|utm_medium|utm_campaign|utm_content|utm_term)$/.test(k) && typeof v === 'string')
            .slice(0, 5)
            .map(([k, v]) => `${k}=${v.slice(0, 80)}`)
        : [];
    const utmSummary = utmEntries.length > 0 ? utmEntries.join(', ') : 'Direct / Organic';
    const waDigits = normalizePhoneForMeta(phone).slice(0, 16);

    const safeSubject = `New Lead: ${stripHeaderInjection(service_type, 40)} from ${stripHeaderInjection(name, 60)}`;

    const emailPromise = (async () => {
      if (!process.env.RESEND_API_KEY) return;
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'DC-EPOXY Leads <noreply@dc-epoxy.com>',
          to: process.env.ADMIN_EMAIL || 'info@dc-epoxy.com',
          subject: safeSubject,
          html: `
            <h2>New Website Enquiry Received</h2>
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(phone)} ${waDigits ? `(<a href="https://wa.me/${waDigits}">Chat on WhatsApp</a> · <a href="tel:+${waDigits}">Call</a>)` : ''}</p>
            <p><strong>Location:</strong> ${escapeHtml(location || 'N/A')}</p>
            <p><strong>Area Size:</strong> ${escapeHtml(area || 'N/A')}</p>
            <p><strong>Service:</strong> ${escapeHtml(service_type)}</p>
            <p><strong>Attribution:</strong> ${escapeHtml(utmSummary)}</p>
            <p><strong>Message:</strong><br/>${escapeHtml(message || 'No message provided.')}</p>
          `,
        });
      } catch (emailErr) {
        console.error('Resend email failed:', emailErr?.name || 'Error');
      }
    })();

    const capiPromise = sendMetaCapiEvent({
      eventName: 'Lead',
      eventId: meta.eventId,
      eventSourceUrl: sanitizeEventSourceUrl(meta.eventSourceUrl || reqMeta.referer, 'https://www.dc-epoxy.com/contact'),
      customData: {
        content_name: service_type,
        content_category: 'Epoxy Flooring',
        currency: 'AED',
      },
      userData: {
        name,
        email,
        phone,
        location,
        country: 'ae',
      },
      fbp: meta.fbp || reqMeta.cookieFbp,
      fbc: meta.fbc || reqMeta.cookieFbc,
      clientIp: reqMeta.clientIp,
      clientUserAgent: reqMeta.clientUserAgent,
    });

    await Promise.allSettled([emailPromise, capiPromise]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Enquiry API route error:', error?.name || 'Error');
    return NextResponse.json({ error: 'Server error. Please try again or WhatsApp +971 55 304 4852.' }, { status: 500 });
  }
}
