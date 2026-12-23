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
      ['atelier-sage-leather-case', 'atelier-sage-leather'],
      ['obsidian-600d-aramid-armor', 'obsidian-aramid'],
      ['frosted-mint-clear-case', 'frosted-mint-clear'],
      ['botanical-bio-flex-case', 'botanical-bio-flex'],
      ['covera-chrono-s1-smart-watch', 'icon-chrono-s1'],
      ['aero-titanium-smart-ring', 'aero-smart-ring'],
      ['magvault-10k-slim-power-bank', 'magvault-10k'],
      ['studio-anc-wireless-earbuds', 'studio-anc-earbuds'],
      ['volt-65w-dual-gan-charger', 'volt-65w-gan'],
    ].map(([from, to]) => ({
      source: `/products/${from}`,
      destination: `/products/${to}`,
      permanent: true,
    }));

    return [
      ...slugRedirects,
      // Clean short share aliases
      { source: '/p/:slug', destination: '/products/:slug', permanent: true },
      { source: '/c/:slug', destination: '/collections/:slug', permanent: true },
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
