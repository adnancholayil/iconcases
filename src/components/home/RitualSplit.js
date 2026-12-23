import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function RitualSplit() {
  return (
    <section className="py-8 sm:py-10 md:py-16 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="rounded-[18px] sm:rounded-[24px] overflow-hidden bg-forest text-white grid grid-cols-1 lg:grid-cols-2">
          {/* Image Half */}
          <div className="relative h-[220px] sm:h-[320px] lg:h-auto lg:min-h-[480px] overflow-hidden">
            <img
              src="/uploads/brand-showcase.webp"
              alt="Icon luxury mobile case collection"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Copy Half */}
          <div className="p-6 sm:p-12 lg:p-16 flex flex-col justify-center">
            <p className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-limepill mb-2.5 sm:mb-4">
              THE ICON STANDARD
            </p>
            <h2 className="font-serif text-[32px] sm:text-[46px] lg:text-[54px] leading-[1.03] tracking-[-0.015em]">
              Crafted for <em className="italic font-normal">tactile</em> precision, not bulk.
            </h2>
            <p className="mt-3 sm:mt-5 text-[13px] sm:text-[14.5px] leading-relaxed text-white/75 max-w-md">
              We mill anodized metal camera rings, tune magnetic hold force, and
              wrap every chassis in fine-grain materials that feel effortless from
              the first hold to the thousandth day.
            </p>

            <div className="mt-5 sm:mt-8 grid grid-cols-3 gap-4 sm:gap-6 max-w-md border-t border-white/15 pt-5 sm:pt-7">
              <div>
                <p className="font-serif text-[28px] sm:text-[36px] leading-none text-limepill">12ft</p>
                <p className="text-[10.5px] sm:text-[11.5px] text-white/65 mt-1">Drop protection</p>
              </div>
              <div>
                <p className="font-serif text-[28px] sm:text-[36px] leading-none text-limepill">N52</p>
                <p className="text-[10.5px] sm:text-[11.5px] text-white/65 mt-1">MagSafe array</p>
              </div>
              <div>
                <p className="font-serif text-[28px] sm:text-[36px] leading-none text-limepill">0.95</p>
                <p className="text-[10.5px] sm:text-[11.5px] text-white/65 mt-1">mm thinnest</p>
              </div>
            </div>

            <div className="mt-6 sm:mt-9">
              <Link
                href="/about"
                className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[13px] font-semibold transition-all"
              >
                <span>Explore Our Craft</span>
                <span className="w-7 h-7 rounded-full bg-[#0b0d0b] text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                  <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
