"use client";

import { useRef, useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { Button } from "./Button";

export interface PopoverAction {
  label: string;
  variant?: "primary" | "outline";
  onClick: () => void;
  disabled?: boolean;
}

interface ActionPopoverProps {
  actions: PopoverAction[];
  triggerAriaLabel?: string;
  align?: "left" | "right";
}

export function ActionPopover({ actions, triggerAriaLabel = "Open actions", align = "right" }: ActionPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [open]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        className="w-7 h-7 flex items-center justify-center rounded text-[#2e2e2e]/40 hover:text-[#2e2e2e] hover:bg-[#2e2e2e]/[0.06] transition-colors duration-200"
        aria-label={triggerAriaLabel}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        type="button"
      >
        <Icon icon="mdi:dots-vertical" width={16} height={16} aria-hidden="true" />
      </button>

      {open && (
        <div
          className={`absolute z-50 top-full mt-1 min-w-[140px] bg-white border border-[#e0e0e0] rounded-[8px] shadow-[0_4px_16px_rgba(0,0,0,0.10)] p-1.5 flex flex-col gap-1 ${align === "right" ? "right-0" : "left-0"}`}
        >
          {actions.map((action) => (
            <Button
              key={action.label}
              size="sm"
              variant={action.variant ?? "primary"}
              disabled={action.disabled}
              className="w-full justify-center"
              onClick={() => {
                action.onClick();
                setOpen(false);
              }}
              type="button"
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
