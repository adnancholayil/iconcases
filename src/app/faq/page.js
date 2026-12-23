'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I check which case fits my phone model?',
    a: 'Use the Phone Model filter on the Shop page or open any product and choose your exact model from the Choose Device dropdown. Only compatible cases are listed.',
  },
  {
    q: 'How do I track my order without an Order ID?',
    a: 'Go to the Track Order page and enter the 10-digit mobile number you used during checkout. You will see all matching orders and live courier updates instantly.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We support verified online payments via PhonePe (UPI, Net Banking, Cards) and Cash on Delivery (COD) across serviceable Indian pincodes. Any applicable COD handling fee is clearly shown before you place the order.',
  },
  {
    q: 'Why was my cart preserved after a failed online payment?',
    a: 'For your convenience and safety, your shopping bag is cleared only after the payment gateway verifies your payment server-side. If a payment fails or is cancelled, you can retry smoothly without re-adding items.',
  },
  {
    q: 'How long does shipping take across India?',
    a: 'Orders are usually dispatched within 24–48 business hours. Estimated delivery is 3–5 business days for metro cities and 4–7 business days for other locations across India.',
  },
  {
    q: 'What is your return & refund policy?',
    a: 'We offer a 3-day return or exchange policy strictly for model-change requests or damaged/defective items only. Share photos or a quick unboxing video on WhatsApp (+91 7448739202) or email iconcasesindia@gmail.com within 3 days of delivery.',
  },
  {
    q: 'Are ICON cases MagSafe compatible?',
    a: 'All cases marked MagSafe feature precision-aligned N52 neodymium magnets designed to work seamlessly with MagSafe chargers, power banks, and magnetic stands.',
  },
  {
    q: 'Do you store my card or UPI PIN details?',
    a: 'No. All online payments are handled directly by our authorized payment gateway over encrypted connections. ICON never sees or stores your card numbers or UPI PIN.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="bg-white pt-28 sm:pt-32 pb-20">
      <div className="mx-auto max-w-[820px] px-5 sm:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-forest/80 mb-3">
          HELP CENTER
        </p>
        <h1 className="font-serif text-[42px] sm:text-[54px] leading-[1.03] tracking-[-0.015em] text-[#111311]">
          Frequently asked questions
        </h1>
        <p className="mt-3 text-[14.5px] text-[#5e625d]">
          Straightforward answers on sizing, payments, shipping, and returns.
        </p>

        <div className="mt-10 divide-y divide-surface-border border-y border-surface-border">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-[15.5px] font-medium text-[#111311]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6b6e6a] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-forest' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 pr-6 text-[14px] leading-[1.75] text-[#525751]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-sm text-[#5e625d]">
          <span>Still have a question?</span>
          <Link
            href="/contact"
            className="font-semibold text-forest hover:underline underline-offset-4"
          >
            Contact our studio team →
          </Link>
        </div>
      </div>
    </div>
  );
}
