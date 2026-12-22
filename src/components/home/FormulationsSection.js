import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function FormulationsSection({ collections = [] }) {
  const featured = collections.slice(0, 3);

  return (
    <section className="bg-white py-8 sm:py-12 md:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* Centered Header */}
        <div className="text-center max-w-xl mx-auto mb-7 sm:mb-10 md:mb-14">
          <p className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#4e524d] mb-2 sm:mb-3">
            COLLECTIONS
          </p>
          <h2 className="font-serif text-[32px] sm:text-[46px] md:text-[54px] leading-[1.03] tracking-[-0.015em] text-[#111311]">
            Craft-engineered protection
          </h2>
          <p className="mt-2.5 sm:mt-4 text-[12.5px] sm:text-[14.5px] leading-relaxed text-[#6b6e6a] max-w-sm sm:max-w-md mx-auto">
            Precision-molded cases built to guard your device and elevate
            how it feels in your hand every day.
          </p>
        </div>

        {/* 3-Column Editorial Collection Cards — compact sleek ratio on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5 md:gap-6">
          {featured.map((col) => (
            <Link
              key={col._id || col.slug}
              href={`/collections/${col.slug}`}
              className="group relative block aspect-[16/10] sm:aspect-[4/3.1] rounded-[15px] sm:rounded-[18px] overflow-hidden bg-surface-card"
            >
              <img
                src={col.image}
                alt={col.name}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

              {/* Frosted glass pill label top-left */}
              <span className="glass-pill absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-[11.5px] font-medium text-white tracking-[0.01em]">
                {col.name}
              </span>

              {/* Bottom caption + arrow */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-end justify-between gap-2.5">
                <p className="text-white/90 text-[11.5px] sm:text-[13px] leading-snug max-w-[82%] line-clamp-2 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
                  {col.description}
                </p>
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 text-forest flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:bg-limepill group-hover:scale-105">
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
