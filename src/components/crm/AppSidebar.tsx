"use client";

import React from "react";
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  FolderTree,
  Layers,
  Users,
  ShoppingBag,
  LifeBuoy,
  Receipt,
  BarChart3,
  Ticket,
  Globe,
  Star,
  Image as ImageIcon,
  MessageSquare,
  ShieldCheck,
  KeyRound,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  X
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export type NavSectionId =
  | "dashboard"
  | "ebooks"
  | "add-ebook"
  | "categories"
  | "collections"
  | "customers"
  | "purchased-ebooks"
  | "customer-support"
  | "orders"
  | "analytics"
  | "coupons"
  | "homepage"
  | "featured"
  | "banners"
  | "reviews"
  | "admin-users"
  | "roles"
  | "activity-logs"
  | "settings";

export interface NavItem {
  id: NavSectionId;
  label: string;
  icon: React.ReactNode;
  planned?: boolean;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> }]
  },
  {
    title: "Catalog Management",
    items: [
      { id: "ebooks", label: "All Ebooks", icon: <BookOpen className="h-4 w-4" /> },
      { id: "add-ebook", label: "Add Ebook", icon: <PlusCircle className="h-4 w-4" /> },
      { id: "categories", label: "Categories", icon: <FolderTree className="h-4 w-4" />, planned: true },
      { id: "collections", label: "Collections", icon: <Layers className="h-4 w-4" />, planned: true }
    ]
  },
  {
    title: "Customer Management",
    items: [
      { id: "customers", label: "All Customers", icon: <Users className="h-4 w-4" /> },
      { id: "purchased-ebooks", label: "Purchased Ebooks", icon: <ShoppingBag className="h-4 w-4" />, planned: true },
      { id: "customer-support", label: "Customer Support", icon: <LifeBuoy className="h-4 w-4" />, planned: true }
    ]
  },
  {
    title: "Business Management",
    items: [
      { id: "orders", label: "Orders & Transactions", icon: <Receipt className="h-4 w-4" />, planned: true },
      { id: "analytics", label: "Sales & Analytics", icon: <BarChart3 className="h-4 w-4" /> },
      { id: "coupons", label: "Coupons & Offers", icon: <Ticket className="h-4 w-4" />, planned: true }
    ]
  },
  {
    title: "Website Management",
    items: [
      { id: "homepage", label: "Homepage Content", icon: <Globe className="h-4 w-4" />, planned: true },
      { id: "featured", label: "Featured Ebooks", icon: <Star className="h-4 w-4" />, planned: true },
      { id: "banners", label: "Banners", icon: <ImageIcon className="h-4 w-4" />, planned: true },
      { id: "reviews", label: "Reviews & Ratings", icon: <MessageSquare className="h-4 w-4" />, planned: true }
    ]
  },
  {
    title: "Administration",
    items: [
      { id: "admin-users", label: "Admin Users", icon: <ShieldCheck className="h-4 w-4" />, planned: true },
      { id: "roles", label: "Roles & Permissions", icon: <KeyRound className="h-4 w-4" />, planned: true },
      { id: "activity-logs", label: "Activity Logs", icon: <Activity className="h-4 w-4" />, planned: true },
      { id: "settings", label: "Settings", icon: <Settings className="h-4 w-4" /> }
    ]
  }
];

interface AppSidebarProps {
  active: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({
  active,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile
}: AppSidebarProps) {
  const sidebarBody = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-[#0c111d] border-r border-white/10">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <BrandLogo collapsed={!isMobile && collapsed} />
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-[#9aa4b7] hover:bg-white/10 hover:text-[#f8fafc]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex rounded-lg p-1.5 text-[#9aa4b7] hover:bg-white/10 hover:text-[#f8fafc]"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed && !isMobile ? item.label : undefined}
                    onClick={() => {
                      onSelect(item.id);
                      if (isMobile) onCloseMobile();
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-[#ff641c] text-white shadow-sm"
                        : "text-[#cbd5e1] hover:bg-white/[0.06] hover:text-[#f8fafc]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </span>
                    {(!collapsed || isMobile) && item.planned && (
                      <span
                        className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-white/5 text-[#9aa4b7]"
                        }`}
                      >
                        Planned
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop / Laptop collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarBody(false)}</div>
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">{sidebarBody(true)}</aside>
        </div>
      )}
    </>
  );
}
