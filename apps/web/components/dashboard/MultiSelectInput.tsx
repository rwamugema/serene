"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Icon } from "@iconify/react";

interface MultiSelectInputProps {
  label: string;
  id: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  error?: string;
}

const labelClass =
  "block text-[11px] font-semibold uppercase tracking-widest text-[#2e2e2e]/60 mb-1.5";

export function MultiSelectInput({
  label,
  id,
  values,
  onChange,
  placeholder = "Type and press Enter or comma…",
  error,
}: MultiSelectInputProps) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (raw: string) => {
    const tag = raw.trim();
    if (tag && !values.includes(tag)) {
      onChange([...values, tag]);
    }
    setInputValue("");
  };

  const removeTag = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && inputValue === "" && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) addTag(inputValue);
  };

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div
        className={`flex flex-wrap gap-1.5 items-center border rounded-lg px-2.5 py-2 bg-white cursor-text transition-shadow focus-within:ring-2 focus-within:ring-[#2e2e2e]/30 ${
          error ? "border-red-400" : "border-[#2e2e2e]/20"
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        {values.map((tag, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 bg-[#2e2e2e]/8 text-[#2e2e2e] text-[11px] font-medium rounded-md px-2 py-0.5"
          >
            {tag}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); removeTag(i); }}
              className="text-[#2e2e2e]/40 hover:text-[#2e2e2e] transition-colors ml-0.5"
              aria-label={`Remove ${tag}`}
            >
              <Icon icon="mdi:close" width={11} height={11} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={values.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] text-[13px] text-[#2e2e2e] bg-transparent outline-none placeholder:text-[#2e2e2e]/30 py-0.5"
        />
      </div>
      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}
