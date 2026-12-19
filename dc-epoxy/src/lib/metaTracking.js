'use client';

import { getMetaPixelId, hashCustomerData } from './hashData.js';
import { sanitizePixelId } from './sanitize.js';

const UTM_STORAGE_KEY = 'dc_epoxy_utms';
export const COOKIE_CONSENT_KEY = 'dc_epoxy_cookie_consent';

export function getCookieConsent() {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (val === 'accepted' || val === 'essential') return val;
    return null;
  } catch {
    return null;
  }
}

export function setCookieConsent(choice) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, choice === 'accepted' ? 'accepted' : 'essential');
    window.dispatchEvent(new CustomEvent('dc-consent-change', { detail: choice }));
  } catch {
    // Ignore restricted storage modes
  }
}

export function getCookie(name) {
  if (typeof document === 'undefined') return '';
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return '';
}

function setCookie(name, value, days = 90) {
  if (typeof document === 'undefined' || !value) return;
  const maxAge = days * 24 * 60 * 60;
  const secureFlag = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
}

/**
 * Sync Meta click attribution (_fbc from fbclid) and UTM parameters across navigation.
 */
export function syncAttributionFromUrl() {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const captured = {};
    for (const key of utmKeys) {
      const val = params.get(key);
      if (val) captured[key] = val.slice(0, 120);
    }
    if (Object.keys(captured).length > 0) {
      const prev = JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) || '{}');
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify({ ...prev, ...captured }));
    }

    // Only write marketing click cookie (_fbc) when user has accepted marketing cookies
    if (getCookieConsent() === 'accepted') {
      const fbclid = params.get('fbclid');
      if (fbclid && fbclid.length <= 500 && /^[a-zA-Z0-9_-]+$/.test(fbclid)) {
        const existingFbc = getCookie('_fbc');
        if (!existingFbc || !existingFbc.endsWith(`.${fbclid}`)) {
          setCookie('_fbc', `fb.1.${Date.now()}.${fbclid}`, 90);
        }
      }
    }
  } catch {
    // Ignore storage/cookie restrictions
  }
}

export function getMetaContext() {
  if (typeof window === 'undefined') {
    return { fbp: '', fbc: '', eventSourceUrl: '', utms: {} };
  }
  let utms = {};
  try {
    utms = JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) || '{}');
  } catch {
    utms = {};
  }
  return {
    fbp: getCookie('_fbp'),
    fbc: getCookie('_fbc'),
    eventSourceUrl: window.location.href,
    utms,
  };
}

export function createEventId(prefix = 'evt') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function sendCapiBeacon(payload) {
  if (typeof window === 'undefined') return;
  const body = JSON.stringify(payload);
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    try {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon('/api/meta-event', blob)) return;
    } catch {
      // Fallback to keepalive fetch
    }
  }
  fetch('/api/meta-event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

/**
 * Track a deduplicated Meta event via Browser Pixel + optional Server CAPI beacon.
 * Respects user marketing consent (never tracks /admin/* routes).
 */
export async function trackMetaEvent({
  eventName,
  customData = {},
  userData = null,
  eventId = null,
  sendServerCapi = true,
  requireConsent = true,
}) {
  if (typeof window === 'undefined' || !eventName) return null;
  if (window.location.pathname.startsWith('/admin')) return null;
  if (requireConsent && getCookieConsent() !== 'accepted') return null;

  syncAttributionFromUrl();
  const finalEventId = eventId || createEventId(eventName.toLowerCase());
  const pixelId = sanitizePixelId(getMetaPixelId());
  const context = getMetaContext();

  let hashedUserData = {};
  if (userData) {
    try {
      hashedUserData = await hashCustomerData(userData);
    } catch {
      hashedUserData = {};
    }
  }

  if (pixelId && typeof window.fbq === 'function') {
    try {
      if (Object.keys(hashedUserData).length > 0) {
        window.fbq('init', pixelId, hashedUserData);
      }
      window.fbq('track', eventName, customData, { eventID: finalEventId });
    } catch {
      // Never block UX on Pixel errors
    }
  }

  if (sendServerCapi) {
    sendCapiBeacon({
      eventName,
      eventId: finalEventId,
      customData,
      fbp: context.fbp,
      fbc: context.fbc,
      eventSourceUrl: context.eventSourceUrl,
    });
  }

  return finalEventId;
}
