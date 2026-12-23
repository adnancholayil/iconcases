import PolicyLayout from '@/components/layout/PolicyLayout';
import { BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Privacy Policy',
  description: `How ${BRAND_NAME} collects, uses, and protects your personal information when you shop with us in India.`,
  alternates: { canonical: '/privacy' },
  openGraph: {
    title: `Privacy Policy | ${BRAND_NAME}`,
    url: absoluteUrl('/privacy'),
  },
};

export default function PrivacyPage() {
  return (
    <PolicyLayout eyebrow="LEGAL & PRIVACY" title="Privacy Policy">
      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          1. Overview
        </h2>
        <p>
          ICON – Cases &amp; Accessories (&ldquo;ICON&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;)
          respects your privacy and protects your personal data in accordance with Indian law,
          including the Information Technology Act, 2000 and the Digital Personal Data Protection
          Act, 2023.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Information We Collect
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Mobile Number &amp; Order Details:</strong> Your mobile number (stored locally
            in your browser for faster checkout and order tracking), name, optional email address,
            and delivery address when placing an order.
          </li>
          <li>
            <strong>Browser Storage Data:</strong> Your shopping bag, saved wishlist items,
            recently viewed products, and entered mobile number are stored in your browser so you
            can return anytime and buy quickly. Clearing your browser storage removes this local
            data.
          </li>
          <li>
            <strong>Payment Information:</strong> Online payments are processed securely by
            authorized payment gateways (such as PhonePe). We never store card numbers, CVV codes,
            UPI PINs, or net banking passwords.
          </li>
          <li>
            <strong>Reviews &amp; Messages:</strong> Photos, videos, or inquiries you voluntarily
            share via product reviews, WhatsApp, Instagram, or email.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. How We Use Your Information
        </h2>
        <p>
          We use your information strictly to process and deliver orders, verify payments, provide
          live order tracking, handle 3-day damaged or model-change exchange requests, reply to
          customer care inquiries, and prevent fraud. We never sell or rent your personal data to
          third parties.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. Sharing With Trusted Partners
        </h2>
        <p>
          Only essential fulfillment data is shared with courier partners (for delivery) and
          authorized payment gateways (for secure transaction verification).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          5. Your Choices &amp; Privacy Contact
        </h2>
        <p>
          You can clear your saved mobile number, wishlist, and bag anytime by clearing your browser
          storage, or contact us directly for order data correction or deletion requests.
        </p>
        <div className="rounded-xl bg-surface-card p-5 text-[13.5px] text-[#3a3e39] space-y-1">
          <p className="font-medium text-[#111311]">ICON – Cases &amp; Accessories · Privacy Desk</p>
          <p>
            Email:{' '}
            <a href="mailto:iconcasesindia@gmail.com" className="underline underline-offset-4 text-forest">
              iconcasesindia@gmail.com
            </a>
          </p>
          <p>
            Mobile / WhatsApp:{' '}
            <a href="https://wa.me/917448739202" className="underline underline-offset-4 text-forest">
              +91 7448739202
            </a>
          </p>
          <p>Store Hours: Open 24×7 Online · Customer Care: 9:00 AM – 10:00 PM IST</p>
        </div>
      </section>
    </PolicyLayout>
  );
}
