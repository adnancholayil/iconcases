import PolicyLayout from '@/components/layout/PolicyLayout';
import { BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Terms & Conditions',
  description: `Terms governing orders, pricing, payments, 3-day exchanges, and website use for ${BRAND_NAME}.`,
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
          By browsing or ordering on ICON – Cases &amp; Accessories (open 24×7 online), you agree to
          these Terms &amp; Conditions.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Products &amp; Pricing
        </h2>
        <p>
          All prices are shown in Indian Rupees (INR) and include applicable taxes unless stated
          otherwise. Slight colour or texture variations may occur due to screen calibration or
          natural leather/finish characteristics.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. Orders, Stock &amp; Payments
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            All orders are subject to live stock availability. For online payments, items are
            temporarily reserved until payment is verified server-side by PhonePe.
          </li>
          <li>
            Cash on Delivery (COD) orders include a handling fee clearly shown prior to confirming
            your order.
          </li>
          <li>
            We reserve the right to cancel orders in case of stock exhaustion, pricing errors, or
            suspected fraud, issuing a full refund for verified prepaid orders.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. 3-Day Return, Exchange &amp; Refund Policy
        </h2>
        <p>
          Returns, exchanges, and refunds are accepted strictly within <strong>3 days of delivery</strong>{' '}
          for damaged, defective, wrong-item, or model-change issues only. See our{' '}
          <a href="/returns" className="underline underline-offset-4 text-[#111311]">
            Return &amp; Refund Policy
          </a>{' '}
          for full details.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          5. Contact &amp; Governing Law
        </h2>
        <p>
          All content, designs, and photography belong to ICON. These terms are governed by the laws
          of India.
        </p>
        <div className="rounded-xl bg-surface-card p-5 text-[13.5px] text-[#3a3e39] space-y-1">
          <p className="font-medium text-[#111311]">ICON – Cases &amp; Accessories</p>
          <p>Email: iconcasesindia@gmail.com</p>
          <p>Mobile / WhatsApp: +91 7448739202</p>
          <p>Instagram: @iconcases.in</p>
        </div>
      </section>
    </PolicyLayout>
  );
}
