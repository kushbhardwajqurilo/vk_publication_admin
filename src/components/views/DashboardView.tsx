"use client";

import { BookOpen, IndianRupee, ShoppingBag, TrendingUp, PlusCircle, ArrowRight } from "lucide-react";
import { AdminAnalytics, AdminDocument } from "@/services/adminApi";
import { StatCard } from "@/components/crm/StatCard";
import { PageHeader } from "@/components/crm/PageHeader";
import { StatusBadge } from "@/components/crm/StatusBadge";
import { EmptyState, LoadingSkeleton } from "@/components/crm/States";
import { NavSectionId } from "@/components/crm/AppSidebar";

interface DashboardViewProps {
  analytics: AdminAnalytics | null;
  documents: AdminDocument[];
  loading: boolean;
  onNavigate: (section: NavSectionId) => void;
}

export function DashboardView({
  analytics,
  documents,
  loading,
  onNavigate
}: DashboardViewProps) {
  const recentEbooks = [...documents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const bestSelling = [...documents]
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Real-time overview of your VK Publications ebook catalog and sales."
        breadcrumbs={[{ label: "Overview" }, { label: "Dashboard" }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => onNavigate("ebooks")}
              className="rounded-xl border border-white/10 bg-[#121827] px-3.5 py-2 text-xs font-semibold text-[#cbd5e1] hover:bg-[#192235]"
            >
              View Catalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate("add-ebook")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff641c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff8a26]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Ebook
            </button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Ebooks"
          value={analytics?.totalFiles ?? 0}
          icon={<BookOpen className="h-5 w-5" />}
          hint={`${analytics?.filesSold ?? 0} sold · ${analytics?.filesNotSold ?? 0} unsold`}
          loading={loading}
        />
        <StatCard
          label="Total Sales Count"
          value={analytics?.totalSalesCount ?? 0}
          icon={<ShoppingBag className="h-5 w-5" />}
          hint="Across all published ebooks"
          loading={loading}
        />
        <StatCard
          label="Estimated Revenue"
          value={`₹${(analytics?.totalRevenue ?? 0).toLocaleString("en-IN")}`}
          icon={<IndianRupee className="h-5 w-5" />}
          hint="Based on salesCount × current price"
          accent
          loading={loading}
        />
        <StatCard
          label="Catalog Sell-Through"
          value={
            analytics && analytics.totalFiles > 0
              ? `${Math.round((analytics.filesSold / analytics.totalFiles) * 100)}%`
              : "0%"
          }
          icon={<TrendingUp className="h-5 w-5" />}
          hint="Ebooks with at least 1 sale"
          loading={loading}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-[#121827] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#f8fafc]">Recently Added Ebooks</h2>
              <button
                type="button"
                onClick={() => onNavigate("ebooks")}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#ff8a26] hover:underline"
              >
                All ebooks <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            {recentEbooks.length === 0 ? (
              <EmptyState title="No ebooks yet" description="Upload your first PDF or EPUB to get started." />
            ) : (
              <div className="divide-y divide-white/5">
                {recentEbooks.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#f8fafc]">{doc.title}</p>
                      <p className="text-xs text-[#9aa4b7]">
                        Added {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge tone="info">{(doc.fileType ?? "pdf").toUpperCase()}</StatusBadge>
                      <span className="text-xs font-semibold text-[#f8fafc]">₹{doc.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#121827] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#f8fafc]">Best-Selling Ebooks</h2>
              <button
                type="button"
                onClick={() => onNavigate("analytics")}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#ff8a26] hover:underline"
              >
                Full analytics <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            {bestSelling.length === 0 ? (
              <EmptyState title="No sales data yet" description="Sales will appear here once ebooks are purchased." />
            ) : (
              <div className="divide-y divide-white/5">
                {bestSelling.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#f8fafc]">{doc.title}</p>
                      <p className="text-xs text-[#9aa4b7]">{doc.salesCount} sales</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-emerald-300">
                      ₹{(doc.salesCount * doc.price).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
