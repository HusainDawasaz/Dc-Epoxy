'use client';

import { getMetaPixelId, hashCustomerData } from './hashData.js';

const UTM_STORAGE_KEY = 'dc_epoxy_utms';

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
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

/**
 * Sync Meta click attribution (_fbc from fbclid) and UTM parameters across navigation.
 */
export function syncAttributionFromUrl() {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const fbclid = params.get('fbclid');
    if (fbclid) {
      const existingFbc = getCookie('_fbc');
      if (!existingFbc || !existingFbc.endsWith(`.${fbclid}`)) {
        setCookie('_fbc', `fb.1.${Date.now()}.${fbclid}`, 90);
      }
    }

    const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const captured = {};
    for (const key of utmKeys) {
      const val = params.get(key);
      if (val) captured[key] = val;
    }
    if (Object.keys(captured).length > 0) {
      const prev = JSON.parse(sessionStorage.getItem(UTM_STORAGE_KEY) || '{}');
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify({ ...prev, ...captured }));
    }
  } catch {
    // Ignore storage/cookie restrictions in private browsing modes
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
 */
export async function trackMetaEvent({
  eventName,
  customData = {},
  userData = null,
  eventId = null,
  sendServerCapi = true,
}) {
  if (typeof window === 'undefined' || !eventName) return null;

  syncAttributionFromUrl();
  const finalEventId = eventId || createEventId(eventName.toLowerCase());
  const pixelId = getMetaPixelId();
  const context = getMetaContext();

  let hashedUserData = {};
  if (userData) {
    try {
      hashedUserData = await hashCustomerData(userData);
    } catch {
      hashedUserData = {};
    }
  }

  if (typeof window.fbq === 'function') {
    try {
      if (Object.keys(hashedUserData).length > 0) {
        // Meta Pixel requires Advanced Matching parameters via init(), not track() options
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
