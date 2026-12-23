import PolicyLayout from '@/components/layout/PolicyLayout';
import { BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Return & Refund Policy',
  description: `Cancellation, return, exchange, and refund terms for ${BRAND_NAME} cases and accessories.`,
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
          1. Order Cancellations
        </h2>
        <p>
          Orders in <strong>Confirmed</strong> status can be requested for cancellation directly
          from the{' '}
          <a href="/track" className="underline underline-offset-4 text-[#111311]">
            Track Order
          </a>{' '}
          page. Once an order has been shipped, it can no longer be cancelled and may instead be
          eligible for return after delivery.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Returns &amp; Exchanges
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Return or exchange requests may be submitted within the eligibility window displayed on
            your order tracking screen (default 7 days from delivery).
          </li>
          <li>
            Items must be unused, unsoiled, in original condition, and accompanied by all original
            packaging and inserts.
          </li>
          <li>
            Wrong-model or defective deliveries qualify for a priority free replacement or full
            refund.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. Refund Processing
        </h2>
        <p>
          Once a returned item is received and inspected (or an eligible prepaid cancellation is
          approved), refunds are initiated back to the original payment method within 3–7 business
          days. For Cash on Delivery (COD) orders, refunds are issued via bank transfer or UPI after
          verification.
        </p>
        <p className="text-[#5e625d]">
          Note: COD handling fees are non-refundable once an order has been dispatched, except in
          cases of damaged or incorrect items sent by us.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. How to Raise a Request
        </h2>
        <p>
          Visit{' '}
          <a href="/track" className="underline underline-offset-4 text-[#111311]">
            Track Order
          </a>
          , enter your mobile number, and select <strong>Request Cancellation</strong> or{' '}
          <strong>Request Return / Exchange</strong> on the eligible order card.
        </p>
      </section>
    </PolicyLayout>
  );
}
