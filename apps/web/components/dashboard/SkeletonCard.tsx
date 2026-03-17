"use client";

export function SkeletonCard() {
  return (
    <div className="card-dark flex items-start gap-4">
      {/* Icon placeholder */}
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#2e2e2e]/8 animate-pulse" />

      <div className="min-w-0 flex-1 flex flex-col gap-2 pt-0.5">
        {/* Label */}
        <div className="h-2 w-2/3 rounded-full bg-[#2e2e2e]/8 animate-pulse" />
        {/* Value */}
        <div className="h-7 w-1/2 rounded-md bg-[#2e2e2e]/10 animate-pulse" />
        {/* Sub */}
        <div className="h-2 w-3/4 rounded-full bg-[#2e2e2e]/6 animate-pulse" />
      </div>
    </div>
  );
}
