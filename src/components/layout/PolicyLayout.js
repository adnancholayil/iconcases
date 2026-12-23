import Link from 'next/link';

export default function PolicyLayout({ eyebrow, title, updated = 'December 2026', children }) {
  return (
    <div className="bg-white pt-28 sm:pt-32 pb-20">
      <div className="mx-auto max-w-[820px] px-5 sm:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-forest/80 mb-3">
          {eyebrow}
        </p>
        <h1 className="font-serif text-[42px] sm:text-[54px] leading-[1.03] tracking-[-0.015em] text-[#111311]">
          {title}
        </h1>
        <p className="mt-3 text-xs uppercase tracking-[0.12em] text-[#7c807a]">
          Last updated: {updated}
        </p>

        <div className="mt-10 pt-8 border-t border-surface-border space-y-8 text-[14.5px] leading-[1.8] text-[#3a3e39]">
          {children}
        </div>

        <div className="mt-14 pt-8 border-t border-surface-border flex flex-wrap items-center justify-between gap-4 text-xs text-[#6b6e6a]">
          <span>Need assistance with an order?</span>
          <div className="flex items-center gap-5 font-medium text-[#111311]">
            <Link href="/track" className="hover:text-forest transition-colors">
              Track Order
            </Link>
            <Link href="/contact" className="hover:text-forest transition-colors">
              Contact Us
            </Link>
            <Link href="/faq" className="hover:text-forest transition-colors">
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
