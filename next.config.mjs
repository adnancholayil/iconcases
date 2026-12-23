/** @type {import('next').NextConfig} */
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const apiOrigin = apiUrl.replace(/\/api\/?$/, '');

const nextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async redirects() {
    const slugRedirects = [
      // Legacy & intermediate slugs -> crisp final short slugs
      ['atelier-sage-leather-case', 'sage-leather'],
      ['atelier-sage-leather', 'sage-leather'],
      ['forest-ombre-magsafe', 'forest-ombre'],
      ['obsidian-600d-aramid-armor', 'obsidian-aramid'],
      ['frosted-mint-clear-case', 'frosted-mint'],
      ['frosted-mint-clear', 'frosted-mint'],
      ['botanical-bio-flex-case', 'botanical-bio'],
      ['botanical-bio-flex', 'botanical-bio'],
      ['covera-chrono-s1-smart-watch', 'chrono-s1'],
      ['icon-chrono-s1', 'chrono-s1'],
      ['aero-titanium-smart-ring', 'aero-ring'],
      ['aero-smart-ring', 'aero-ring'],
      ['magvault-10k-slim-power-bank', 'magvault-10k'],
      ['studio-anc-wireless-earbuds', 'studio-anc'],
      ['studio-anc-earbuds', 'studio-anc'],
      ['volt-65w-dual-gan-charger', 'volt-65w'],
      ['volt-65w-gan', 'volt-65w'],
    ].map(([from, to]) => ({
      source: `/products/${from}`,
      destination: `/products/${to}`,
      permanent: true,
    }));

    return [
      ...slugRedirects,
      // Ultra-short share & section aliases
      { source: '/p/:slug', destination: '/products/:slug', permanent: true },
      { source: '/c/:slug', destination: '/collections/:slug', permanent: true },
      { source: '/cases', destination: '/shop', permanent: true },
      { source: '/tech', destination: '/accessories', permanent: true },
      { source: '/gear', destination: '/accessories', permanent: true },
      { source: '/bag', destination: '/cart', permanent: true },
      { source: '/buy', destination: '/checkout', permanent: true },
      { source: '/order', destination: '/track', permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Static files in public/uploads/ (catalog WebPs) serve directly from Vercel CDN first;
      // any newly uploaded runtime images/videos fall through to the backend API server.
      fallback: [
        {
          source: '/uploads/:path*',
          destination: `${apiOrigin}/uploads/:path*`,
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: '/uploads/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
