/**
 * Meta Pixel & Conversions API normalization and SHA-256 hashing utilities.
 * Conforms to Meta's Advanced Matching specification:
 * - Email: trimmed, lowercased
 * - Phone: digits only with country code (no '+', spaces, or leading zeros)
 * - Names / City / Country: trimmed, lowercased
 */

export const DEFAULT_META_PIXEL_ID = '1073041902083577';

export function getMetaPixelId() {
  return (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_META_PIXEL_ID) || DEFAULT_META_PIXEL_ID;
}

/**
 * Normalize a phone number to Meta's digits-only E.164-without-plus format.
 * Defaults local UAE mobile patterns (05xxxxxxxx or 5xxxxxxxx) to country code 971.
 */
export function normalizePhoneForMeta(phone) {
  if (!phone) return '';
  let digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('05') && digits.length === 10) {
    digits = '971' + digits.slice(1);
  } else if (digits.startsWith('5') && digits.length === 9) {
    digits = '971' + digits;
  }
  return digits;
}

export function normalizeCityForMeta(city) {
  if (!city) return '';
  return String(city).trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function sha256Browser(message) {
  const clean = String(message).trim().toLowerCase();
  if (!clean) return '';
  if (typeof crypto === 'undefined' || !crypto.subtle) return '';
  const msgBuffer = new TextEncoder().encode(clean);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash customer data for Meta Pixel Advanced Matching (client-side Web Crypto API).
 * @param {Object} data - { email, phone, firstName, lastName, city, country }
 * @returns {Promise<Object>} Hashed fields ready for fbq('init', pixelId, hashedData)
 */
export async function hashCustomerData({ email, phone, firstName, lastName, city, country = 'ae' }) {
  const result = {};

  if (email && String(email).trim()) {
    const em = await sha256Browser(email);
    if (em) result.em = em;
  }

  const cleanPhone = normalizePhoneForMeta(phone);
  if (cleanPhone) {
    const ph = await sha256Browser(cleanPhone);
    if (ph) result.ph = ph;
  }

  if (firstName && String(firstName).trim()) {
    const fn = await sha256Browser(firstName);
    if (fn) result.fn = fn;
  }

  if (lastName && String(lastName).trim()) {
    const ln = await sha256Browser(lastName);
    if (ln) result.ln = ln;
  }

  const cleanCity = normalizeCityForMeta(city);
  if (cleanCity) {
    const ct = await sha256Browser(cleanCity);
    if (ct) result.ct = ct;
  }

  if (country && String(country).trim()) {
    const c = await sha256Browser(country);
    if (c) result.country = c;
  }

  return result;
}
