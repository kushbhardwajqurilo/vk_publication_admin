"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CreditCard,
  ShoppingBag,
  IndianRupee,
  UserPlus,
  LogIn,
  Clock
} from "lucide-react";
import { adminApi, AdminCustomerDetailResponse } from "@/services/adminApi";
import { StatCard } from "@/components/crm/StatCard";
import { Tabs } from "@/components/crm/Tabs";
import { StatusBadge } from "@/components/crm/StatusBadge";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/crm/States";
import { CopyIdButton } from "@/components/crm/CopyIdButton";

interface CustomerDetailViewProps {
  customerId: string;
  onBack: () => void;
}

function formatDateTime(iso: string | null | undefined, fallback = "Not recorded") {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatInrFromPaise(paise: number | null) {
  if (paise === null || paise === undefined) return "Unavailable";
  if (paise === 0) return "₹0";
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function CustomerDetailView({ customerId, onBack }: CustomerDetailViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AdminCustomerDetailResponse | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCustomerDetails(customerId);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load customer details.");
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error || !data) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Customers
        </button>
        <ErrorState
          message={error || "Customer not found."}
          onRetry={() => void loadDetail()}
        />
      </div>
    );
  }

  const { customer, purchasedEbooks, transactions, activity } = data;
  const initials = customer.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Customers
      </button>

      <div className="rounded-xl border border-white/10 bg-[#121827] p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ff641c]/15 text-lg font-bold text-[#ff8a26]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold text-white">{customer.fullName}</h1>
            <div className="mt-1 flex items-center gap-2">
              <p className="truncate font-mono text-xs text-slate-400">{customer.id}</p>
              <CopyIdButton value={customer.id} label="Copy customer ID" />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-300">
              <span>{customer.email}</span>
              <span>{customer.mobile ?? "Not provided"}</span>
              <span>Registered: {formatDateTime(customer.createdAt)}</span>
              <span>Last Login: {formatDateTime(customer.lastLoginAt, "Not recorded")}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Owned Ebooks"
          value={customer.stats.totalOwnedEbooks}
          icon={<BookOpen className="h-5 w-5" />}
        />
        <StatCard
          label="Paid Purchases"
          value={customer.stats.totalPaidPurchases}
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label="Total Orders"
          value={customer.stats.totalOrders}
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          label="Historical Spending"
          value={formatInrFromPaise(customer.stats.totalHistoricalSpending)}
          icon={<IndianRupee className="h-5 w-5" />}
        />
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "ebooks", label: `Purchased Ebooks (${purchasedEbooks.length})` },
          { id: "transactions", label: `Transactions (${transactions.length})` },
          { id: "activity", label: `Activity (${activity.length})` }
        ]}
      />

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#121827] p-6 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-400">Customer ID</p>
            <p className="mt-1 text-sm text-white">{customer.id}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Full Name</p>
            <p className="mt-1 text-sm text-white">{customer.fullName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Email</p>
            <p className="mt-1 text-sm text-white">{customer.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Mobile</p>
            <p className="mt-1 text-sm text-white">{customer.mobile ?? "Not provided"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Registration Date</p>
            <p className="mt-1 text-sm text-white">{formatDateTime(customer.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Last Successful Login</p>
            <p className="mt-1 text-sm text-white">
              {formatDateTime(customer.lastLoginAt, "Not recorded")}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Last Purchase Date</p>
            <p className="mt-1 text-sm text-white">
              {formatDateTime(customer.lastPurchaseDate, "Not recorded")}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Free Acquisitions</p>
            <p className="mt-1 text-sm text-white">{customer.stats.freeAcquisitionsCount}</p>
          </div>
        </div>
      )}

      {activeTab === "ebooks" && (
        purchasedEbooks.length === 0 ? (
          <EmptyState
            title="No owned ebooks"
            description="This customer has not acquired any ebooks yet."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {purchasedEbooks.map((book) => (
              <div
                key={book.documentId}
                className="flex h-full gap-4 rounded-xl border border-white/10 bg-[#121827] p-4"
              >
                {book.coverImageUrl ? (
                  <img
                    src={book.coverImageUrl}
                    alt={book.title}
                    className="h-24 w-16 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded bg-[#192235] text-slate-500">
                    <BookOpen className="h-6 w-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-medium text-white">{book.title}</p>
                    <span className="shrink-0 rounded border border-white/10 bg-[#192235] px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                      {(book.fileType ?? "pdf").toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {book.author ?? "VK Publications"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <StatusBadge
                      tone={
                        book.acquisitionType === "paid"
                          ? "success"
                          : book.acquisitionType === "free"
                            ? "info"
                            : "warning"
                      }
                    >
                      {book.acquisitionType.toUpperCase()}
                    </StatusBadge>
                    <span className="text-xs text-slate-300">
                      {book.originalPurchaseAmount !== null
                        ? formatInrFromPaise(book.originalPurchaseAmount)
                        : book.acquisitionType === "free"
                          ? "₹0"
                          : "Unavailable"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Acquired: {formatDateTime(book.acquisitionDate, "Not recorded")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === "transactions" && (
        transactions.length === 0 ? (
          <EmptyState
            title="No transactions"
            description="No payment records exist for this customer."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#121827]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Ebook</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Fulfillment</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.map((tx) => (
                  <tr key={tx.orderId}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="truncate">{tx.orderId}</span>
                        <CopyIdButton value={tx.orderId} label="Copy order ID" />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white">{tx.ebookTitle}</td>
                    <td className="px-4 py-3 text-slate-200">
                      {formatInrFromPaise(tx.amount)} {tx.currency}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        tone={tx.paymentState === "verified" ? "success" : "warning"}
                      >
                        {tx.paymentState}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        tone={tx.fulfillmentState === "completed" ? "success" : "neutral"}
                      >
                        {tx.fulfillmentState ?? "none"}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {formatDateTime(tx.transactionDate, "Not recorded")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {activeTab === "activity" && (
        activity.length === 0 ? (
          <EmptyState title="No recorded activity" description="No activity events recorded." />
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#121827] p-6">
            <ol className="relative space-y-6 border-l border-white/10 pl-6">
              {activity.map((ev, idx) => {
                const descLower = ev.description.toLowerCase();
                const isRegistration = ev.type === "registered" || descLower.includes("registered");
                const isLogin = ev.type === "login" || descLower.includes("login");
                const isFree = descLower.includes("free");
                const Icon = isRegistration
                  ? UserPlus
                  : isLogin
                    ? LogIn
                    : isFree
                      ? BookOpen
                      : ev.type === "purchase"
                        ? ShoppingBag
                        : Clock;

                return (
                  <li key={`${ev.type}-${idx}`} className="relative">
                    <span className="absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-[#192235] text-[#ff8a26]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white">{ev.description}</span>
                      <span className="text-xs text-slate-400">
                        {formatDateTime(ev.timestamp)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )
      )}
    </div>
  );
}
