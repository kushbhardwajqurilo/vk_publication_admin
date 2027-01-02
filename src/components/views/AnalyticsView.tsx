"use client";

import { AdminAnalytics, AdminDocument } from "@/services/adminApi";
import { PageHeader } from "@/components/crm/PageHeader";
import { StatCard } from "@/components/crm/StatCard";
import { DataTable, Column } from "@/components/crm/DataTable";
import { StatusBadge } from "@/components/crm/StatusBadge";
import { BookOpen, IndianRupee, ShoppingBag, FileText } from "lucide-react";

interface AnalyticsViewProps {
  analytics: AdminAnalytics | null;
  documents: AdminDocument[];
}

export function AnalyticsView({ analytics, documents }: AnalyticsViewProps) {
  const pdfCount = documents.filter((d) => (d.fileType ?? "pdf") === "pdf").length;
  const epubCount = documents.filter((d) => d.fileType === "epub").length;

  const sortedByRevenue = [...documents].sort(
    (a, b) => b.salesCount * b.price - a.salesCount * a.price
  );

  const columns: Column<AdminDocument>[] = [
    {
      key: "title",
      header: "Ebook",
      render: (doc) => <span className="font-medium text-[#f8fafc]">{doc.title}</span>
    },
    {
      key: "format",
      header: "Format",
      render: (doc) => <StatusBadge tone="info">{(doc.fileType ?? "pdf").toUpperCase()}</StatusBadge>
    },
    {
      key: "price",
      header: "Current Price",
      align: "right",
      render: (doc) => `₹${doc.price}`
    },
    {
      key: "sales",
      header: "Sales",
      align: "right",
      render: (doc) => doc.salesCount
    },
    {
      key: "revenue",
      header: "Est. Revenue",
      align: "right",
      render: (doc) => (
        <span className="font-semibold text-emerald-300">
          ₹{(doc.salesCount * doc.price).toLocaleString("en-IN")}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Analytics"
        description="Catalog performance and revenue breakdown from /api/admin/analytics."
        breadcrumbs={[{ label: "Business Management" }, { label: "Sales & Analytics" }]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue (Est.)"
          value={`₹${(analytics?.totalRevenue ?? 0).toLocaleString("en-IN")}`}
          icon={<IndianRupee className="h-5 w-5" />}
          hint="salesCount × current price"
          accent
        />
        <StatCard
          label="Total Units Sold"
          value={analytics?.totalSalesCount ?? 0}
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label="PDF Titles"
          value={pdfCount}
          icon={<FileText className="h-5 w-5" />}
        />
        <StatCard
          label="EPUB Titles"
          value={epubCount}
          icon={<BookOpen className="h-5 w-5" />}
        />
      </div>

      <DataTable
        columns={columns}
        data={sortedByRevenue}
        keyExtractor={(d) => d.id}
      />
    </div>
  );
}
