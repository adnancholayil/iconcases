import PolicyLayout from '@/components/layout/PolicyLayout';
import { BRAND_NAME, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Shipping & Delivery Policy',
  description: `Dispatch timelines, shipping charges, COD handling fees, and tracking details for ${BRAND_NAME} orders across India.`,
  alternates: { canonical: '/shipping' },
  openGraph: {
    title: `Shipping & Delivery Policy | ${BRAND_NAME}`,
    url: absoluteUrl('/shipping'),
  },
};

export default function ShippingPage() {
  return (
    <PolicyLayout eyebrow="FULFILLMENT" title="Shipping & Delivery Policy">
      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          1. Dispatch Timelines
        </h2>
        <p>
          Orders placed before 2:00 PM IST on business days (Monday – Saturday) are typically
          dispatched within 24–48 hours after confirmation and payment verification. Orders placed on
          Sundays or public holidays ship on the next working day.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          2. Estimated Delivery
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Metro Cities:</strong> 3–5 business days after dispatch.</li>
          <li><strong>Rest of India:</strong> 4–7 business days after dispatch.</li>
          <li>
            Delivery timelines are estimates and may vary slightly during festive seasons, severe
            weather, or remote pincode servicing.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          3. Shipping &amp; COD Fees
        </h2>
        <p>
          Orders above the complimentary shipping threshold shown in your shopping bag qualify for
          free standard shipping across India. Orders below the threshold carry a flat shipping fee
          displayed transparently at checkout. Cash on Delivery (COD) orders include a handling fee
          shown prior to order confirmation.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          4. Order Tracking
        </h2>
        <p>
          Track your shipment anytime on our{' '}
          <a href="/track" className="underline underline-offset-4 text-[#111311]">
            Track Order
          </a>{' '}
          page using the 10-digit mobile number provided at checkout. Once handed to our courier
          partner, your live tracking ID and status updates appear there automatically.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-[28px] leading-tight text-[#111311]">
          5. Damaged or Missing Packages
        </h2>
        <p>
          If your package arrives visibly tampered with or damaged, please capture clear photos or a
          short unboxing video and contact us within 48 hours of delivery so we can arrange a
          replacement promptly.
        </p>
      </section>
    </PolicyLayout>
  );
}
