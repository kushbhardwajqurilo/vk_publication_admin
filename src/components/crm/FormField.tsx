"use client";

import React from "react";

interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FormField({ label, hint, error, required, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#cbd5e1]">
        {label}
        {required && <span className="ml-1 text-[#ff641c]">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-[#9aa4b7]">{hint}</p>}
      {error && <p className="text-[11px] text-rose-400">{error}</p>}
    </div>
  );
}
