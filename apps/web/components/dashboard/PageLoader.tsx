"use client";

import { Icon } from "@iconify/react";

interface PageLoaderProps {
  message?: string;
}

export function PageLoader({ message = "Loading" }: PageLoaderProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#f5f5f5]">
      <Icon
        icon="mdi:loading"
        width={28}
        height={28}
        className="text-[#2e2e2e]/40 animate-spin"
        aria-hidden="true"
      />
      <p className="text-[12px] font-semibold uppercase tracking-widest text-[#2e2e2e]/40">
        {message}
      </p>
    </div>
  );
}
