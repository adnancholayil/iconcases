export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://iconcases-rnxb.vercel.app'
).replace(/\/$/, '');

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

export const BRAND_NAME = 'Icon';
export const DEFAULT_TITLE = 'Icon — Precision Crafted Mobile Cases & Tech Accessories';
export const DEFAULT_DESCRIPTION =
  'Shop luxury mobile cases crafted in full-grain Italian leather, 600D aramid fiber, and N52 MagSafe armor — plus smart watches, smart rings, ANC earbuds, and GaN chargers with pan-India shipping.';

export const DEFAULT_KEYWORDS = [
  'Icon',
  'Icon cases',
  'luxury mobile cases India',
  'iPhone 16 Pro case',
  'iPhone 16 Pro Max case',
  'MagSafe phone case',
  'Italian leather iPhone case',
  'aramid fiber phone case',
  'Samsung S25 Ultra case',
  'Pixel 9 Pro case',
  'smart ring India',
  'smart watch India',
  'MagSafe power bank',
  '65W GaN charger',
  'wireless ANC earbuds',
  'everyday carry tech',
];

export const DEFAULT_OG_IMAGE = '/icons/og-default.png';

export function absoluteUrl(pathOrUrl = '/') {
  const val = String(pathOrUrl || '/').trim();
  if (/^https?:\/\//i.test(val)) return val;
  return `${SITE_URL}${val.startsWith('/') ? val : `/${val}`}`;
}

export function stripTags(text = '') {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
