import Link from 'next/link';
import { ChevronRight, Feather, Layers, Magnet, ShieldCheck } from 'lucide-react';
import { BRAND_NAME, DEFAULT_OG_IMAGE, SITE_URL, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Materials & Craft',
  description:
    'Discover how Icon engineers precision mobile cases using full-grain Italian leather, 600D aramid fiber, and N52 MagSafe magnetic arrays.',
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: absoluteUrl('/about'),
    siteName: BRAND_NAME,
    title: `Materials & Craft | ${BRAND_NAME}`,
    description:
      'Italian leather, woven 600D aramid fiber, and N52 MagSafe protection engineered for everyday carry.',
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'Icon Materials & Craft' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Materials & Craft | ${BRAND_NAME}`,
    images: [DEFAULT_OG_IMAGE],
  },
};

const STANDARDS = [
  {
    icon: ShieldCheck,
    title: 'Multi-Axis Drop Engineering',
    body: 'Internal honeycomb air channels absorb and redirect corner shock energy so slim cases survive 12 ft real-world impacts.',
  },
  {
    icon: Layers,
    title: 'Tactile Architectural Materials',
    body: 'Full-grain vegetable-tanned Italian leather, woven 600D aramid fiber, and stone-matte ceramic polymers built to age gracefully.',
  },
  {
    icon: Magnet,
    title: 'Precision N52 Magnet Arrays',
    body: '38 flush-mounted neodymium magnets engineered to maximize wireless charging alignment and lock firmly to MagSafe mounts.',
  },
  {
    icon: Feather,
    title: 'Zero-Bulk Proportions',
    body: 'Micro-milled anodized aluminum camera bezels and 0.95 mm ultra-thin profiles that preserve your phone’s natural balance.',
  },
];

export default function AboutPage() {
  return (
    <div className="pt-20 md:pt-24">
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 mt-4">
        <div className="rounded-[24px] overflow-hidden bg-forest text-white grid grid-cols-1 lg:grid-cols-2">
          <div className="p-9 sm:p-14 lg:p-16 flex flex-col justify-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-limepill mb-4">
              DESIGN PHILOSOPHY
            </p>
            <h1 className="font-serif text-[46px] sm:text-[60px] lg:text-[68px] leading-[1.0] tracking-[-0.015em]">
              Quiet luxury, <em className="italic font-normal">serious</em> protection.
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-white/75 max-w-md">
              Icon was created with one conviction: your phone case is the object
              you touch most every day. It should feel considered, minimal, and
              uncompromisingly protective.
            </p>
            <div className="mt-8">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[13px] font-semibold transition-all"
              >
                <span>Shop All Cases</span>
                <span className="w-7 h-7 rounded-full bg-[#0b0d0b] text-white flex items-center justify-center">
                  <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                </span>
              </Link>
            </div>
          </div>

          <div className="relative min-h-[340px] lg:min-h-[480px]">
            <img
              src="/uploads/brand-showcase.webp"
              alt="Icon crafted mobile cases"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 md:py-24">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#4e524d] mb-3">
            BUILD STANDARDS
          </p>
          <h2 className="font-serif text-[42px] sm:text-[52px] leading-tight text-[#111311]">
            Four non-negotiables behind every case
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STANDARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[20px] bg-surface-card p-8 sm:p-10"
              >
                <div className="w-11 h-11 rounded-full bg-forest text-limepill flex items-center justify-center mb-6">
                  <Icon className="w-5 h-5 stroke-[1.7]" />
                </div>
                <h3 className="font-serif text-[32px] leading-tight text-[#111311] mb-3">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#5e625d]">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
