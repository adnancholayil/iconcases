// Centralized Icon localStorage keys with seamless backward-compatible migration from legacy keys

const FAVORITES_KEY = 'icon_favorites';
const LEGACY_FAVORITES_KEY = 'covera_favorites';
const RECENT_KEY = 'icon_recent_viewed';
const CUSTOMER_PHONE_KEY = 'icon_customer_phone';
const MAX_RECENT = 5;

function migrateLegacyArray(newKey, legacyKey) {
  if (typeof window === 'undefined') return [];
  try {
    const rawNew = window.localStorage.getItem(newKey);
    if (rawNew) {
      const parsed = JSON.parse(rawNew);
      if (Array.isArray(parsed)) return parsed;
    }
    const rawLegacy = window.localStorage.getItem(legacyKey);
    if (rawLegacy) {
      const parsed = JSON.parse(rawLegacy);
      if (Array.isArray(parsed)) {
        window.localStorage.setItem(newKey, JSON.stringify(parsed));
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function getFavorites() {
  return migrateLegacyArray(FAVORITES_KEY, LEGACY_FAVORITES_KEY).filter(
    (s) => typeof s === 'string' && s.trim()
  );
}

export function setFavorites(slugs) {
  if (typeof window === 'undefined') return;
  try {
    const unique = [...new Set((slugs || []).filter((s) => typeof s === 'string' && s.trim()))];
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(unique));
    window.dispatchEvent(new CustomEvent('icon:favorites-change', { detail: unique }));
  } catch {
    // ignore storage errors
  }
}

export function toggleFavoriteSlug(slug) {
  const current = getFavorites();
  const exists = current.includes(slug);
  const next = exists ? current.filter((s) => s !== slug) : [slug, ...current];
  setFavorites(next);
  return { saved: !exists, list: next };
}

export function getRecentlyViewed() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((s) => typeof s === 'string' && s.trim()).slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

export function getCustomerPhone() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(CUSTOMER_PHONE_KEY) || '';
  } catch {
    return '';
  }
}

export function setCustomerPhone(raw) {
  if (typeof window === 'undefined') return '';
  const digits = String(raw || '').replace(/\D/g, '');
  const clean =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits.slice(-10);
  try {
    if (/^[6-9]\d{9}$/.test(clean)) {
      window.localStorage.setItem(CUSTOMER_PHONE_KEY, clean);
      window.dispatchEvent(new CustomEvent('icon:phone-change', { detail: clean }));
      return clean;
    }
  } catch {
    // ignore storage errors
  }
  return '';
}

export function recordRecentlyViewed(slug) {
  if (typeof window === 'undefined' || !slug) return;
  try {
    const current = getRecentlyViewed().filter((s) => s !== slug);
    const next = [slug, ...current].slice(0, MAX_RECENT);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}
