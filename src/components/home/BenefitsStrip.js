import { Magnet, ShieldCheck, Feather, Layers } from 'lucide-react';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: '12 ft Drop Tested',
    description: 'Air-pocketed corner channels engineered to absorb concrete impacts.',
  },
  {
    icon: Magnet,
    title: 'N52 MagSafe Lock',
    description: '38 precision-aligned neodymium magnets for firm snap-on charging.',
  },
  {
    icon: Feather,
    title: 'Feather-Slim Profile',
    description: 'Ultra-thin geometry starting at 0.95 mm with zero pocket bulk.',
  },
  {
    icon: Layers,
    title: 'Elevated Materials',
    description: 'Italian pebbled leather, 600D aramid fiber, and frosted Bayer PC.',
  },
];

export default function BenefitsStrip() {
  return (
    <section className="py-8 sm:py-12 md:py-16 bg-white">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[14px] sm:rounded-[18px] bg-surface-soft border border-surface-border/70 p-4 sm:p-7 transition-colors hover:bg-sage-wash/60"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-forest text-limepill flex items-center justify-center mb-3 sm:mb-5">
                  <Icon className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 stroke-[1.7]" />
                </div>
                <h3 className="font-serif text-[19px] sm:text-[26px] leading-tight text-[#111311] mb-1 sm:mb-2">
                  {item.title}
                </h3>
                <p className="text-[11.5px] sm:text-[13.5px] leading-relaxed text-[#6b6e6a]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
