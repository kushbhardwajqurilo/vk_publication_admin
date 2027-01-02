"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyIdButtonProps {
  value: string;
  label?: string;
}

export function CopyIdButton({ value, label = "Copy ID" }: CopyIdButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Copied!" : label}
      aria-label={copied ? "Copied" : label}
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-white/10 bg-[#192235] text-slate-400 transition hover:border-[#ff641c]/50 hover:text-[#ff8a26]"
    >
      {copied ? (
        <Check className="h-3 w-3 text-emerald-400" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </button>
  );
}
