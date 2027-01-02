"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, totalItems, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col gap-2 border-t border-white/10 px-4 py-3 text-xs text-[#9aa4b7] sm:flex-row sm:items-center sm:justify-between">
      <span>
        Page <strong className="text-[#f8fafc]">{page}</strong> of{" "}
        <strong className="text-[#f8fafc]">{totalPages}</strong> ({totalItems} total)
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#192235] px-2.5 py-1.5 font-medium text-[#cbd5e1] hover:bg-white/10 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#192235] px-2.5 py-1.5 font-medium text-[#cbd5e1] hover:bg-white/10 disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
