'use client';

function Shimmer({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-gradient-to-r from-[#e7ece5] via-[#f1f4f0] to-[#e7ece5] ${className}`}
    />
  );
}

export function ShellSkeleton() {
  return (
    <div className="min-h-screen bg-[#f4f6f3] flex">
      {/* Sidebar skeleton */}
      <div className="hidden lg:flex w-64 shrink-0 flex-col bg-[#0f261b] p-5 gap-6">
        <div className="space-y-2 pb-4 border-b border-white/10">
          <div className="h-7 w-20 rounded-lg bg-white/15 animate-pulse" />
          <div className="h-2.5 w-24 rounded bg-white/10 animate-pulse" />
        </div>
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-9 rounded-lg bg-white/10 animate-pulse" />
          ))}
        </div>
      </div>

      {/* Main skeleton */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="bg-white border-b border-[#e2e7e0] px-6 py-4 flex items-center justify-between">
          <div className="space-y-2">
            <Shimmer className="h-7 w-40" />
            <Shimmer className="h-3 w-64" />
          </div>
          <Shimmer className="h-9 w-28 rounded-lg" />
        </div>
        <div className="p-6 max-w-[1400px] w-full mx-auto">
          <DashboardSkeleton />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-[#e3e8e1] p-5 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <Shimmer className="h-3 w-24" />
                <Shimmer className="h-8 w-32" />
                <Shimmer className="h-2.5 w-28" />
              </div>
              <Shimmer className="w-10 h-10 rounded-xl shrink-0" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Shimmer className="h-4 w-52" />
          <div className="flex gap-2">
            {[...Array(5)].map((_, i) => (
              <Shimmer key={i} className="h-8 w-12 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e3e8e1] p-5 space-y-4">
          <Shimmer className="h-6 w-40" />
          <div className="h-44 flex items-end gap-3 pt-4">
            {[35, 65, 45, 85, 55, 70, 95].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full animate-pulse rounded-t-lg bg-[#e7ece5]"
                  style={{ height: `${h}%` }}
                />
                <Shimmer className="h-2.5 w-8" />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#e3e8e1] p-5 space-y-3">
          <Shimmer className="h-6 w-36" />
          {[...Array(4)].map((_, i) => (
            <Shimmer key={i} className="h-11 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 sm:p-5 space-y-3">
      {[...Array(rows)].map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 py-2 border-b last:border-0 border-[#f0f3ee]"
        >
          <Shimmer className="w-12 h-12 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Shimmer className="h-3.5 w-48 max-w-full" />
            <Shimmer className="h-2.5 w-28" />
          </div>
          <Shimmer className="h-6 w-16 rounded-full hidden sm:block" />
          <Shimmer className="h-4 w-16" />
          <Shimmer className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {[...Array(5)].map((_, col) => (
        <div
          key={col}
          className="rounded-2xl border border-[#e2e8e0] bg-[#f4f6f3] p-3 space-y-2.5 min-h-[280px]"
        >
          <div className="flex items-center justify-between px-1">
            <Shimmer className="h-3.5 w-20" />
            <Shimmer className="h-5 w-6 rounded-full" />
          </div>
          {[...Array(col === 0 ? 2 : 1)].map((__, r) => (
            <div key={r} className="bg-white rounded-xl border border-[#e1e6de] p-3 space-y-2.5">
              <div className="flex justify-between">
                <Shimmer className="h-3 w-20" />
                <Shimmer className="h-3 w-12" />
              </div>
              <Shimmer className="h-3 w-28" />
              <div className="flex items-center gap-2 pt-2 border-t border-[#f0f3ee]">
                <Shimmer className="w-8 h-8 rounded-lg shrink-0" />
                <Shimmer className="h-2.5 flex-1" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
