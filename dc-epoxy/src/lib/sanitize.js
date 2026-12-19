/**
 * Strict sanitizers and validators shared across client and server modules.
 */

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAFE_PIXEL_ID_RE = /^\d{5,25}$/;

export function sanitizeHexColor(value, fallback) {
  const str = String(value || '').trim();
  return HEX_COLOR_RE.test(str) ? str : fallback;
}

/**
 * Only allow relative paths ("/...") or https:// URLs.
 * Also blocks broken opaque Google Photos URLs that trigger ERR_BLOCKED_BY_ORB.
 */
export function sanitizeMediaUrl(value, fallback = '') {
  const str = String(value || '').trim();
  if (!str) return fallback;
  if (str.startsWith('/') && !str.startsWith('//')) {
    if (/[\s"'()\\<>]/.test(str)) return fallback;
    return str;
  }
  try {
    const parsed = new URL(str);
    if (parsed.protocol !== 'https:') return fallback;
    if (parsed.hostname.endsWith('googleusercontent.com')) return fallback;
    if (/["'()\\<>]/.test(parsed.href)) return fallback;
    return parsed.href;
  } catch {
    return fallback;
  }
}

export function sanitizeExternalUrl(value, fallback = 'https://www.instagram.com/dc_epoxy_/') {
  const str = String(value || '').trim();
  if (!str) return fallback;
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeMailto(value, fallback = '') {
  const str = String(value || '').trim();
  if (!EMAIL_RE.test(str) || /[?&<>\\\r\n]/.test(str)) return fallback;
  return `mailto:${str}`;
}

export function isValidEmail(value) {
  const str = String(value || '').trim();
  return str.length <= 254 && EMAIL_RE.test(str);
}

export function sanitizePixelId(value, fallback = '') {
  const str = String(value || '').trim();
  return SAFE_PIXEL_ID_RE.test(str) ? str : fallback;
}

export function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function stripHeaderInjection(val, maxLen = 120) {
  return String(val ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function sanitizeEventSourceUrl(value, fallback = 'https://www.dc-epoxy.com/') {
  const str = String(value || '').trim();
  if (!str) return fallback;
  try {
    const parsed = new URL(str);
    const allowedHosts = new Set(['www.dc-epoxy.com', 'dc-epoxy.com']);
    if (parsed.protocol === 'https:' && allowedHosts.has(parsed.hostname)) {
      return parsed.href.slice(0, 1000);
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function isValidServiceSlug(value) {
  const allowed = new Set([
    'Garage Epoxy',
    'Metallic Epoxy',
    'Flake Flooring',
    'Commercial',
    'Commercial Coating',
    'Industrial',
    'Industrial Flooring',
    'Healthcare',
    'Healthcare Flooring',
    'Other',
  ]);
  const clean = String(value || '').trim();
  return allowed.has(clean) ? clean : 'Other';
}

export function sanitizeInt(value, fallback = 0, min = 0, max = 9999) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
}
