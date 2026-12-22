import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 pt-40 pb-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-forest font-medium mb-3">
        404 — PAGE NOT FOUND
      </p>
      <h1 className="font-serif text-[52px] sm:text-[64px] leading-none text-[#111311] mb-4">
        Case not found.
      </h1>
      <p className="text-sm text-[#6b6e6a] mb-8">
        The page or mobile case you are looking for may have been moved or retired.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-forest text-white text-sm font-medium hover:bg-forest-light transition-colors"
      >
        Return Home
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
