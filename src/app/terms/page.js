import PolicyLayout from '@/components/layout/PolicyLayout';
import { BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Terms & Conditions',
  description: `Terms governing orders, pricing, payments, warranty, and website use for ${BRAND_NAME}.`,
  alternates: { canonical: '/terms' },
  openGraph: {
    title: `Terms & Conditions | ${BRAND_NAME}`,
    url: absoluteUrl('/terms'),
  },
};

export default function TermsPage() {
  return (
    <PolicyLayout eyebrow="LEGAL" title="Terms & Conditions">
      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          1. Acceptance of Terms
        </h2>
        <p>
          By browsing or placing an order on ICON – Cases &amp; Accessories, you agree to these
          Terms &amp; Conditions. Please review them carefully before completing a purchase.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Products &amp; Pricing
        </h2>
        <p>
          All prices are listed in Indian Rupees (INR) and are inclusive of applicable taxes unless
          stated otherwise. We strive to display accurate device compatibility, colours, and product
          images; slight tonal variations may occur across screens and natural materials.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. Orders, Stock &amp; Payments
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Orders are accepted subject to stock availability. For online payments, items are
            temporarily reserved until payment is verified server-side by the payment gateway.
          </li>
          <li>
            Cash on Delivery (COD) orders may carry a handling fee displayed clearly at checkout
            before you confirm your order.
          </li>
          <li>
            We reserve the right to cancel orders in cases of stock exhaustion, pricing errors,
            unverifiable delivery addresses, or suspected fraud, with full refund for any verified
            prepaid payment.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. Cancellations, Returns &amp; Refunds
        </h2>
        <p>
          Eligible Confirmed orders can be requested for cancellation directly from the Track Order
          page. Post-delivery return and exchange eligibility is governed by our{' '}
          <a href="/returns" className="underline underline-offset-4 text-[#111311]">
            Return &amp; Refund Policy
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          5. Intellectual Property &amp; Governing Law
        </h2>
        <p>
          All site visuals, copy, and product photography remain the property of ICON. These terms
          are governed by the laws of India, with jurisdiction in [Insert City, State], India.
        </p>
        <div className="rounded-xl bg-surface-card p-5 text-[13.5px] text-[#3a3e39] space-y-1">
          <p className="font-medium text-[#111311]">Business Information</p>
          <p>Legal Entity: [Insert Registered Business Name]</p>
          <p>GSTIN: [Insert GSTIN if applicable]</p>
          <p>Registered Office: [Insert Business Address, India]</p>
        </div>
      </section>
    </PolicyLayout>
  );
}
