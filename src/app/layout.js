import { Instrument_Serif, Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import StorefrontShell from '@/components/layout/StorefrontShell';
import ScrollToTop from '@/components/layout/ScrollToTop';
import PwaManager from '@/components/ui/PwaManager';
import {
  API_URL,
  BRAND_NAME,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  SITE_URL,
  absoluteUrl,
} from '@/lib/seo';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport = {
  themeColor: '#123123',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${BRAND_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  applicationName: BRAND_NAME,
  authors: [{ name: BRAND_NAME, url: SITE_URL }],
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  category: 'shopping',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Icon',
    statusBarStyle: 'black-translucent',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: BRAND_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Icon — Precision Crafted Mobile Cases & Tech Accessories',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

async function getStorefrontConfig() {
  try {
    const res = await fetch(`${API_URL}/storefront/config`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data || null;
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }) {
  const config = await getStorefrontConfig();
  const theme = config?.theme || {};

  const themeCss = `
    :root {
      --color-forest: ${theme.forest || '#123123'};
      --color-forest-light: ${theme.forestLight || '#1b4733'};
      --color-sage: ${theme.sage || '#7c8769'};
      --color-newsletter-bg: ${theme.newsletterBg || '#7b927a'};
      --color-limepill: ${theme.limepill || '#e7f991'};
      --color-card-bg: ${theme.cardBg || '#f4f4f4'};
      --color-sale-badge: ${theme.saleBadge || '#b94a3e'};
      --color-best-badge: ${theme.bestBadge || '#789278'};
    }
  `;

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/icons/icon-512.png'),
    email: 'iconcasesindia@gmail.com',
    description: DEFAULT_DESCRIPTION,
    areaServed: 'IN',
  };

  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND_NAME,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-white text-[#111311] min-h-screen flex flex-col"
      >
        <AuthProvider>
          <CartProvider>
            <PwaManager>
              <ScrollToTop />
              <StorefrontShell config={config}>{children}</StorefrontShell>
            </PwaManager>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
