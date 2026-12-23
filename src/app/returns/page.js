import PolicyLayout from '@/components/layout/PolicyLayout';
import { BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Return & Refund Policy',
  description: `3-day return, model-change exchange, and refund policy for ${BRAND_NAME} orders.`,
  alternates: { canonical: '/returns' },
  openGraph: {
    title: `Return & Refund Policy | ${BRAND_NAME}`,
    url: absoluteUrl('/returns'),
  },
};

export default function ReturnsPage() {
  return (
    <PolicyLayout eyebrow="CUSTOMER CARE" title="Return & Refund Policy">
      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          1. 3-Day Return &amp; Exchange Eligibility
        </h2>
        <p>
          We offer a <strong>3-day return or exchange policy</strong> from the date of delivery
          <strong> strictly for the following reasons only</strong>:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Damaged or Defective Product:</strong> Item arrived physically damaged,
            cracked, or with a manufacturing defect.
          </li>
          <li>
            <strong>Wrong Item / Model Change:</strong> You received the wrong product/model or
            need to exchange for a different phone model (subject to stock availability).
          </li>
        </ul>
        <p className="text-[#5e625d]">
          Returns for general change of mind or after 3 days of delivery are not eligible.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Condition &amp; Unboxing Proof
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Items must be unused, undamaged (except transit damage), and returned in original
            packaging with all included inserts.
          </li>
          <li>
            For damaged or wrong-item claims, please share clear photos or a short unboxing video
            on WhatsApp (<strong>+91 7448739202</strong>) or email (
            <strong>iconcasesindia@gmail.com</strong>) within 3 days of delivery.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. Refunds &amp; Model-Change Replacements
        </h2>
        <p>
          Refunds are approved <strong>only under our 3-day damaged, defective, or wrong/model-change
          policy</strong> (if a replacement unit is unavailable). Once inspected and approved:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Online Payments:</strong> Refunded to the original payment method within 3–7
            business days.
          </li>
          <li>
            <strong>Cash on Delivery (COD):</strong> Refunded via UPI or bank transfer after
            verification.
          </li>
          <li>
            For model-change exchanges requested by the customer, reverse/reshipment charges may
            apply if applicable.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. Order Cancellations
        </h2>
        <p>
          Orders in <strong>Confirmed</strong> status can be requested for cancellation directly
          from the{' '}
          <a href="/track" className="underline underline-offset-4 text-[#111311]">
            Track Order
          </a>{' '}
          page before dispatch. Once shipped, orders follow the 3-day policy above.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          5. Need Help With a Return?
        </h2>
        <div className="rounded-xl bg-surface-card p-5 text-[13.5px] text-[#3a3e39] space-y-1">
          <p className="font-medium text-[#111311]">ICON Customer Care (9:00 AM – 10:00 PM IST)</p>
          <p>
            WhatsApp / Call:{' '}
            <a href="https://wa.me/917448739202" className="underline underline-offset-4 text-forest">
              +91 7448739202
            </a>
          </p>
          <p>
            Email:{' '}
            <a href="mailto:iconcasesindia@gmail.com" className="underline underline-offset-4 text-forest">
              iconcasesindia@gmail.com
            </a>
          </p>
          <p>
            Instagram:{' '}
            <a
              href="https://www.instagram.com/iconcases.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 text-forest"
            >
              @iconcases.in
            </a>
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
}
