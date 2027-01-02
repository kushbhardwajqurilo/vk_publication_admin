"use client";

import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  hint?: string;
  accent?: boolean;
  loading?: boolean;
}

export function StatCard({ label, value, icon, hint, accent = false, loading = false }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        accent
          ? "border-[#ff641c]/35 bg-gradient-to-br from-[#ff641c]/12 via-[#121827] to-[#121827]"
          : "border-white/10 bg-[#121827]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#9aa4b7] truncate">{label}</p>
          {loading ? (
            <div className="mt-2 h-7 w-20 animate-pulse rounded-md bg-white/10" />
          ) : (
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#f8fafc]">{value}</p>
          )}
          {hint && <p className="mt-1 text-[11px] text-[#9aa4b7]">{hint}</p>}
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            accent
              ? "border-[#ff641c]/35 bg-[#ff641c]/15 text-[#ff8a26]"
              : "border-white/10 bg-[#192235] text-[#cbd5e1]"
          }`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
