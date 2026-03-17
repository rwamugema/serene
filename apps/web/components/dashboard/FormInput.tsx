"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, ReactNode } from "react";

type AsInput = { as?: "input" } & InputHTMLAttributes<HTMLInputElement>;
type AsTextarea = { as: "textarea" } & TextareaHTMLAttributes<HTMLTextAreaElement>;
type AsSelect = { as: "select"; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>;

type FormInputProps = {
  label: string;
  id: string;
  error?: string;
} & (AsInput | AsTextarea | AsSelect);

const labelClass = "block text-[11px] font-semibold uppercase tracking-widest text-[#2e2e2e]/60 mb-1.5";
const inputClass =
  "w-full border border-[#2e2e2e]/20 rounded-lg px-3 py-2 text-[13px] text-[#2e2e2e] bg-white outline-none focus:ring-2 focus:ring-[#2e2e2e]/30 transition-shadow placeholder:text-[#2e2e2e]/30";

export function FormInput(props: FormInputProps) {
  const { label, id, error, as = "input", ...rest } = props as FormInputProps & { as?: string; children?: ReactNode };

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {as === "textarea" ? (
        <textarea
          id={id}
          className={`${inputClass} resize-none`}
          rows={3}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : as === "select" ? (
        <select
          id={id}
          className={inputClass}
          {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}
        >
          {(rest as { children?: ReactNode }).children}
        </select>
      ) : (
        <input
          id={id}
          className={inputClass}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      {error && (
        <p className="text-[11px] text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
}
