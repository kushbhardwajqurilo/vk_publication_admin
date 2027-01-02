"use client";

import { BookOpen } from "lucide-react";

interface BrandLogoProps {
  collapsed?: boolean;
  subtitle?: string;
}

export function BrandLogo({ collapsed = false, subtitle = "Admin CRM" }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff641c]/15 text-[#ff641c] ring-1 ring-[#ff641c]/30">
        <BookOpen className="h-5 w-5" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-base font-bold tracking-tight text-[#f8fafc]">
            VK <span className="text-[#ff641c]">Publications</span>
          </span>
          <span className="text-[11px] font-medium text-[#9aa4b7]">{subtitle}</span>
        </div>
      )}
    </div>
  );
}
