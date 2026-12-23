import Link from 'next/link';
import { Mail, MessageCircle, Clock, ArrowRight, Instagram, Phone } from 'lucide-react';
import { API_URL, BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Contact Us',
  description: `Reach ${BRAND_NAME} 24×7 online — Customer Care available 9:00 AM – 10:00 PM IST on WhatsApp, phone, Instagram, and email.`,
  alternates: { canonical: '/contact' },
  openGraph: {
    title: `Contact Us | ${BRAND_NAME}`,
    url: absoluteUrl('/contact'),
  },
};

async function getBusinessConfig() {
  try {
    const res = await fetch(`${API_URL}/storefront/config`, { next: { revalidate: 60 } });
    if (!res.ok) return {};
    const json = await res.json();
    return json.data?.business || {};
  } catch {
    return {};
  }
}

export default async function ContactPage() {
  const business = await getBusinessConfig();
  const whatsappDigits =
    String(business.whatsappNumber || '+917448739202').replace(/\D/g, '') || '917448739202';
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    'Hi Icon Cases team, I need help with a product or order.'
  )}`;
  const contactEmail = business.contactEmail || 'iconcasesindia@gmail.com';
  const instagramUrl = business.instagramUrl || 'https://www.instagram.com/iconcases.in/';

  return (
    <div className="bg-white pt-28 sm:pt-32 pb-20">
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <div className="max-w-xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-forest/80 mb-3">
            CLIENT SERVICES
          </p>
          <h1 className="font-serif text-[44px] sm:text-[58px] leading-[1.02] tracking-[-0.015em] text-[#111311]">
            Contact us
          </h1>
          <p className="mt-4 text-[14.5px] leading-relaxed text-[#5e625d]">
            Our online store is <strong>open 24×7</strong>. Customer care is available daily from{' '}
            <strong>9:00 AM – 10:00 PM IST</strong> for model fit questions, orders, and 3-day
            exchange support.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* WhatsApp */}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl bg-surface-card hover:bg-sage-wash p-7 flex flex-col justify-between gap-5 transition-colors"
          >
            <div>
              <div className="w-10 h-10 rounded-full bg-forest text-limepill flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-[26px] text-[#111311]">WhatsApp Support</h2>
              <p className="text-[13.5px] text-[#5e625d] mt-1.5 leading-relaxed">
                Fastest way to check phone model fit, real product photos, or order updates.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
              <span>+91 7448739202 · Chat now</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>

          {/* Instagram */}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl bg-surface-card hover:bg-sage-wash p-7 flex flex-col justify-between gap-5 transition-colors"
          >
            <div>
              <div className="w-10 h-10 rounded-full bg-forest text-limepill flex items-center justify-center mb-4">
                <Instagram className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-[26px] text-[#111311]">Instagram</h2>
              <p className="text-[13.5px] text-[#5e625d] mt-1.5 leading-relaxed">
                Follow new drops, reels, and everyday carry inspiration — or DM us directly.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
              <span>@iconcases.in · Open Instagram</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>

          {/* Email */}
          <div className="rounded-2xl border border-surface-border p-7 flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-full bg-[#f4f6f3] text-forest flex items-center justify-center mb-4">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-[26px] text-[#111311]">Email</h2>
              <p className="text-[13.5px] text-[#5e625d] mt-1.5 leading-relaxed">
                For order support, 3-day damaged / model-change requests, or bulk inquiries.
              </p>
            </div>
            <a
              href={`mailto:${contactEmail}`}
              className="text-sm font-semibold text-forest hover:underline underline-offset-4 break-all"
            >
              {contactEmail}
            </a>
          </div>

          {/* Call & Availability */}
          <div className="rounded-2xl border border-surface-border p-7 flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 rounded-full bg-[#f4f6f3] text-forest flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-[26px] text-[#111311]">Availability</h2>
              <p className="text-[13.5px] text-[#5e625d] mt-2 leading-relaxed">
                <strong>Website:</strong> Open 24 × 7 (order anytime)
                <br />
                <strong>Customer Care:</strong> 9:00 AM – 10:00 PM IST
              </p>
            </div>
            <a
              href="tel:+917448739202"
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline underline-offset-4"
            >
              <Phone className="w-4 h-4" />
              <span>+91 7448739202</span>
            </a>
          </div>
        </div>

        <div className="mt-10 rounded-2xl bg-forest text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-limepill/90">
              SELF-SERVICE
            </p>
            <h3 className="font-serif text-[28px] sm:text-[32px] leading-tight mt-1">
              Already placed an order?
            </h3>
            <p className="text-[13.5px] text-white/70 mt-1">
              Track live delivery status or request a 3-day model-change / damaged return.
            </p>
          </div>
          <Link
            href="/track"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-sm font-semibold shrink-0 transition-colors"
          >
            <span>Track Order</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
