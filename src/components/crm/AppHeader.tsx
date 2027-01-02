"use client";

import { useState } from "react";
import { Menu, LogOut, Settings, ChevronDown, User } from "lucide-react";
import { AdminUser } from "@/services/adminApi";

interface AppHeaderProps {
  admin: AdminUser;
  sectionTitle: string;
  onOpenMobileNav: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function AppHeader({
  admin,
  sectionTitle,
  onOpenMobileNav,
  onOpenSettings,
  onLogout
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#080b13]/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="rounded-xl border border-white/10 bg-[#121827] p-2 text-[#cbd5e1] hover:bg-[#192235] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <span className="truncate text-sm font-semibold text-[#f8fafc]">{sectionTitle}</span>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#121827] px-3 py-1.5 text-left hover:bg-[#192235]"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ff641c]/15 text-[#ff8a26]">
            <User className="h-4 w-4" />
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-xs font-semibold text-[#f8fafc]">{admin.fullName}</p>
            <p className="text-[10px] text-[#9aa4b7]">{admin.email}</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-[#9aa4b7]" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-white/10 bg-[#121827] p-1.5 shadow-2xl">
            <div className="border-b border-white/10 px-3 py-2 sm:hidden">
              <p className="text-xs font-semibold text-[#f8fafc]">{admin.fullName}</p>
              <p className="text-[10px] text-[#9aa4b7] truncate">{admin.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-white/5 hover:text-[#f8fafc]"
            >
              <Settings className="h-3.5 w-3.5" />
              Account &amp; Security
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
