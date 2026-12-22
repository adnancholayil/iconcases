import { Instrument_Serif, Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import StorefrontShell from '@/components/layout/StorefrontShell';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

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

export const metadata = {
  title: 'Icon — Precision Crafted Mobile Cases',
  description:
    'Minimalist luxury mobile cases crafted in Italian leather, aerospace aramid fiber, and MagSafe silicone. Built for everyday carry.',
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

  return (
    <html lang="en" className={`${instrumentSerif.variable} ${inter.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-white text-[#111311] min-h-screen flex flex-col"
      >
        <AuthProvider>
          <CartProvider>
            <StorefrontShell config={config}>{children}</StorefrontShell>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
