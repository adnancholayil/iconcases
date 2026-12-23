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
          respects your privacy and is committed to protecting personal data in accordance with
          applicable Indian laws, including the Information Technology Act, 2000 and the Digital
          Personal Data Protection Act, 2023.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Information We Collect
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Order &amp; Delivery Details:</strong> Your name, mobile number, optional email
            address, delivery street address, city, state, and pincode when you place an order.
          </li>
          <li>
            <strong>Payment Information:</strong> Online payments are processed securely by
            authorized payment gateways (such as PhonePe). We do not store card numbers, CVV codes,
            UPI PINs, or net banking passwords on our servers.
          </li>
          <li>
            <strong>Device &amp; Browsing Data:</strong> Basic local storage data (such as your
            shopping bag session, saved wishlist, and recently viewed items) to keep your shopping
            experience smooth.
          </li>
          <li>
            <strong>Reviews &amp; Media:</strong> Content you voluntarily submit in product reviews
            or inquiries.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. How We Use Your Information
        </h2>
        <p>
          We use your data strictly to fulfill and ship orders, provide live order tracking, verify
          online payments, respond to support or warranty requests, prevent fraud, and improve our
          product lineup. We never sell or rent your personal information to third parties.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. Sharing With Service Providers
        </h2>
        <p>
          Order details are shared only with essential fulfillment partners — courier companies for
          delivery and authorized payment gateways for transaction verification — strictly for
          completing your purchase.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          5. Your Rights &amp; Grievance Contact
        </h2>
        <p>
          You may request access to, correction of, or deletion of your order contact data (subject
          to tax and legal record retention obligations) by reaching out via our{' '}
          <a href="/contact" className="underline underline-offset-4 text-[#111311]">
            Contact page
          </a>
          .
        </p>
        <div className="rounded-xl bg-surface-card p-5 text-[13.5px] text-[#3a3e39] space-y-1">
          <p className="font-medium text-[#111311]">Grievance &amp; Privacy Contact</p>
          <p>Business Name: [Insert Registered Business Name]</p>
          <p>Email: [Insert Support Email Address]</p>
          <p>Address: [Insert Business Address, India]</p>
        </div>
      </section>
    </PolicyLayout>
  );
}
