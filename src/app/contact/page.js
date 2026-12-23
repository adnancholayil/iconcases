import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Clock, ArrowRight } from 'lucide-react';
import { API_URL, BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Contact Us',
  description: `Get in touch with ${BRAND_NAME} for product fit questions, order support, wholesale inquiries, or returns.`,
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
  const whatsappDigits = String(business.whatsappNumber || '').replace(/\D/g, '');
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hi Icon team, I have a question about your products.'
      )}`
    : '';
  const contactEmail = business.contactEmail || '';
  const businessAddress = business.businessAddress || '';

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
            Questions about phone model compatibility, MagSafe strength, or an existing order? Our
            studio team is happy to help.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* WhatsApp */}
          <div className="rounded-2xl bg-surface-card p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="w-10 h-10 rounded-full bg-forest text-limepill flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-[26px] text-[#111311]">WhatsApp Support</h2>
              <p className="text-[13.5px] text-[#5e625d] mt-1.5 leading-relaxed">
                Fastest way to check device fit, view real photos, or get order updates.
              </p>
            </div>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline underline-offset-4"
              >
                <span>Chat on WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <p className="text-xs text-[#7c807a]">
                [Configure WhatsApp Business Number in Admin Settings]
              </p>
            )}
          </div>

          {/* Email */}
          <div className="rounded-2xl bg-surface-card p-7 flex flex-col justify-between gap-5">
            <div>
              <div className="w-10 h-10 rounded-full bg-forest text-limepill flex items-center justify-center mb-4">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-[26px] text-[#111311]">Email</h2>
              <p className="text-[13.5px] text-[#5e625d] mt-1.5 leading-relaxed">
                For order inquiries, returns, collaborations, or bulk gifting requests.
              </p>
            </div>
            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                className="text-sm font-semibold text-forest hover:underline underline-offset-4"
              >
                {contactEmail}
              </a>
            ) : (
              <p className="text-xs text-[#7c807a]">
                [Configure Business Email in Admin Settings]
              </p>
            )}
          </div>

          {/* Studio Hours */}
          <div className="rounded-2xl border border-surface-border p-7">
            <div className="w-10 h-10 rounded-full bg-[#f4f6f3] text-forest flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-[26px] text-[#111311]">Support Hours</h2>
            <p className="text-[13.5px] text-[#5e625d] mt-2 leading-relaxed">
              Monday – Saturday · 10:00 AM – 7:00 PM IST
              <br />
              Closed on Sundays &amp; national holidays.
            </p>
          </div>

          {/* Address */}
          <div className="rounded-2xl border border-surface-border p-7">
            <div className="w-10 h-10 rounded-full bg-[#f4f6f3] text-forest flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-[26px] text-[#111311]">Studio Location</h2>
            <p className="text-[13.5px] text-[#5e625d] mt-2 leading-relaxed">
              {businessAddress || '[Insert Registered Business Address, India — configurable in Admin Settings]'}
            </p>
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
              Track live delivery status or request a cancellation / return using your phone number.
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
