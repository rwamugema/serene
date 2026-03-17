"use client";

interface TableSkeletonProps {
  rows?: number;
}

export function TableSkeleton({ rows = 5 }: TableSkeletonProps) {
  return (
    <div className="bg-white border border-[#e0e0e0] rounded-[10px] overflow-hidden">
      {/* Header row */}
      <div className="px-4 py-3 border-b border-[#e0e0e0] flex items-center gap-6">
        {[40, 28, 20, 16].map((w, i) => (
          <div
            key={i}
            className={`h-2.5 rounded-full bg-[#2e2e2e]/10 animate-pulse`}
            style={{ width: `${w}%` }}
          />
        ))}
      </div>

      {/* Data rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="px-4 py-3.5 border-b border-[#e0e0e0] last:border-b-0 flex items-center gap-6"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="w-[40%] flex flex-col gap-1.5">
            <div className="h-2.5 w-3/4 rounded-full bg-[#2e2e2e]/10 animate-pulse" />
            <div className="h-2 w-1/2 rounded-full bg-[#2e2e2e]/6 animate-pulse" />
          </div>
          <div className="h-2.5 w-[28%] rounded-full bg-[#2e2e2e]/8 animate-pulse" />
          <div className="h-5 w-[20%] rounded-full bg-[#2e2e2e]/6 animate-pulse" />
          <div className="h-5 w-[16%] rounded-full bg-[#2e2e2e]/8 animate-pulse" />
        </div>
      ))}
    </div>
  );
}
