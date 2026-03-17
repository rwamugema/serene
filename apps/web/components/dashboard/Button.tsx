"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "@iconify/react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline";
  size?: "sm" | "default";
  isLoading?: boolean;
  children: ReactNode;
}

export function Button({ variant = "primary", size = "default", isLoading = false, className = "", children, disabled, ...rest }: ButtonProps) {
  const base = variant === "primary" ? "btn-gold" : "btn-outline-gold";
  const sizeClass =
    size === "sm"
      ? variant === "primary"
        ? "py-[6px] px-3 text-[11px]"
        : "py-[5px] px-3 text-[11px]"
      : "";

  return (
    <button
      className={`${base} ${sizeClass} ${isLoading ? "opacity-60 cursor-not-allowed" : ""} ${className}`.trim()}
      disabled={disabled ?? isLoading}
      {...rest}
    >
      {isLoading && (
        <Icon
          icon="mdi:loading"
          width={14}
          height={14}
          className="animate-spin mr-1.5 flex-shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
