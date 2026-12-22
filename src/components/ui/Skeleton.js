export function SkeletonBlock({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-gradient-to-r from-[#eef1ec] via-[#f6f8f5] to-[#eef1ec] bg-[length:200%_100%] ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-[16px] bg-surface-card p-3 sm:p-4 flex flex-col gap-3">
      <SkeletonBlock className="aspect-[1/0.92] w-full rounded-[12px]" />
      <div className="flex items-end justify-between gap-2 pt-1">
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-2.5 w-14 rounded-full" />
          <SkeletonBlock className="h-3.5 w-3/4 rounded-full" />
          <SkeletonBlock className="h-3 w-16 rounded-full" />
        </div>
        <SkeletonBlock className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0" />
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-9 pt-[108px] sm:pt-[118px] pb-16">
        <SkeletonBlock className="h-3 w-48 mb-7 rounded-full" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Gallery skeleton */}
          <div className="lg:col-span-6 space-y-3">
            <SkeletonBlock className="aspect-square max-h-[540px] w-full rounded-[20px]" />
            <div className="flex gap-2.5">
              {[1, 2, 3, 4].map((n) => (
                <SkeletonBlock key={n} className="w-16 h-16 rounded-[10px] shrink-0" />
              ))}
            </div>
          </div>

          {/* Info column skeleton */}
          <div className="lg:col-span-6 space-y-4">
            <SkeletonBlock className="h-3 w-28 rounded-full" />
            <SkeletonBlock className="h-12 w-4/5 rounded-xl" />
            <SkeletonBlock className="h-4 w-56 rounded-full" />
            <SkeletonBlock className="h-9 w-40 rounded-lg mt-2" />
            <SkeletonBlock className="h-px w-full my-4" />
            <div className="flex gap-4">
              <SkeletonBlock className="h-11 w-64 rounded-[10px]" />
              <div className="flex gap-2 items-center">
                {[1, 2, 3].map((n) => (
                  <SkeletonBlock key={n} className="w-8 h-8 rounded-full" />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <SkeletonBlock className="h-12 w-28 rounded-full" />
              <SkeletonBlock className="h-12 flex-1 rounded-full" />
            </div>
            <SkeletonBlock className="h-12 w-full rounded-full" />
            <SkeletonBlock className="h-16 w-full rounded-xl mt-4" />
            <div className="space-y-3 pt-4">
              {[1, 2, 3].map((n) => (
                <SkeletonBlock key={n} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div>
      <SkeletonBlock className="w-full h-[500px] sm:h-[580px] lg:h-[650px] rounded-none" />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12">
        <div className="flex items-end justify-between mb-7">
          <SkeletonBlock className="h-10 w-56 rounded-lg" />
          <div className="flex gap-2">
            <SkeletonBlock className="h-9 w-24 rounded-full" />
            <SkeletonBlock className="h-9 w-24 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[1, 2, 3, 4].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ShopSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 pt-28 pb-16">
      <SkeletonBlock className="h-3 w-32 mb-2 rounded-full" />
      <SkeletonBlock className="h-12 w-72 mb-3 rounded-lg" />
      <SkeletonBlock className="h-4 w-96 max-w-full mb-8 rounded-full" />
      <div className="flex gap-2 mb-8 overflow-hidden">
        {[1, 2, 3, 4, 5].map((n) => (
          <SkeletonBlock key={n} className="h-9 w-24 rounded-full shrink-0" />
        ))}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <ProductCardSkeleton key={n} />
        ))}
      </div>
    </div>
  );
}
