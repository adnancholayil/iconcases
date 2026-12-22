import { Star } from 'lucide-react';

const REVIEWS = [
  {
    name: 'Elena R.',
    product: 'Atelier Leather Case',
    quote:
      'The sage olive Italian leather feels extraordinary from day one. The metal buttons click crisply and the MagSafe wallet locks on without ever slipping.',
  },
  {
    name: 'Marcus T.',
    product: 'Obsidian Aramid Armor',
    quote:
      'Thin enough that it barely feels like a case is on my phone, yet the 600D woven grip and raised camera bezel survived a drop straight onto stone.',
  },
  {
    name: 'Nadia K.',
    product: 'Frosted Mint Clear Case',
    quote:
      'Finally a translucent case that refuses to turn yellow or pick up fingerprints. The subtle matte tint looks clean against natural titanium.',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-10 sm:py-14 md:py-20 bg-white overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="text-center max-w-lg mx-auto mb-7 sm:mb-12">
          <p className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-[#4e524d] mb-2 sm:mb-3">
            COMMUNITY NOTES
          </p>
          <h2 className="font-serif text-[32px] sm:text-[44px] md:text-[48px] leading-[1.04] tracking-[-0.015em] text-[#111311]">
            Trusted by everyday carry
          </h2>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-3.5 sm:gap-5 md:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
          {REVIEWS.map((review) => (
            <blockquote
              key={review.name}
              className="w-[82vw] max-w-[340px] md:w-auto md:max-w-none shrink-0 snap-start rounded-[16px] sm:rounded-[18px] bg-surface-card p-5 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-0.5 text-forest mb-3.5 sm:mb-5">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-forest stroke-forest" />
                  ))}
                </div>
                <p className="text-[13.5px] sm:text-[15px] leading-relaxed text-[#222522]">
                  “{review.quote}”
                </p>
              </div>
              <footer className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-surface-border flex items-center justify-between text-xs">
                <span className="font-semibold text-[#111311]">{review.name}</span>
                <span className="text-[#6b6e6a]">{review.product}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
