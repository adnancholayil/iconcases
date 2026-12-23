export default function manifest() {
  return {
    name: 'Icon — Mobile Cases & Tech Accessories',
    short_name: 'Icon',
    description:
      'Minimalist luxury mobile cases, MagSafe gear, smart watches, smart rings, ANC earbuds, and GaN chargers.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#123123',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
