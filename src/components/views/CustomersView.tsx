"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Users, UserPlus, ShoppingBag, UserX, Eye } from "lucide-react";
import {
  adminApi,
  AdminCustomerListItem,
  AdminCustomerStats,
  AdminCustomersQuery,
} from "@/services/adminApi";
import { PageHeader } from "@/components/crm/PageHeader";
import { StatCard } from "@/components/crm/StatCard";
import { SearchInput } from "@/components/crm/SearchInput";
import { FilterBar } from "@/components/crm/FilterBar";
import { DataTable, Column } from "@/components/crm/DataTable";
import { Pagination } from "@/components/crm/Pagination";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/crm/States";
import { CopyIdButton } from "@/components/crm/CopyIdButton";

interface CustomersViewProps {
  onSelectCustomer: (customerId: string) => void;
}

function formatDate(iso: string | null | undefined, fallback = "Not recorded") {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(
  iso: string | null | undefined,
  fallback = "Not recorded",
) {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatInrFromPaise(paise: number | null) {
  if (paise === null || paise === undefined) return "Unavailable";
  if (paise === 0) return "₹0";
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function CustomersView({ onSelectCustomer }: CustomersViewProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [purchaseStatus, setPurchaseStatus] =
    useState<AdminCustomersQuery["purchaseStatus"]>("all");
  const [sortBy, setSortBy] =
    useState<AdminCustomersQuery["sortBy"]>("createdAt");
  const [sortOrder, setSortOrder] =
    useState<AdminCustomersQuery["sortOrder"]>("desc");
  const [registeredFrom, setRegisteredFrom] = useState("");
  const [registeredTo, setRegisteredTo] = useState("");
  const [lastLoginFrom, setLastLoginFrom] = useState("");
  const [lastLoginTo, setLastLoginTo] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customers, setCustomers] = useState<AdminCustomerListItem[]>([]);
  const [stats, setStats] = useState<AdminCustomerStats | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const requestSeq = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchCustomers = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCustomers({
        page,
        limit,
        search: debouncedSearch || undefined,
        sortBy,
        sortOrder,
        purchaseStatus,
        registeredFrom: registeredFrom || undefined,
        registeredTo: registeredTo || undefined,
        lastLoginFrom: lastLoginFrom || undefined,
        lastLoginTo: lastLoginTo || undefined,
      });
      if (seq !== requestSeq.current) return;
      setCustomers(res.customers);
      setStats(res.stats);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      if (seq !== requestSeq.current) return;
      setError(
        err instanceof Error ? err.message : "Failed to load customers.",
      );
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [
    page,
    limit,
    debouncedSearch,
    sortBy,
    sortOrder,
    purchaseStatus,
    registeredFrom,
    registeredTo,
    lastLoginFrom,
    lastLoginTo,
  ]);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  function clearFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setPurchaseStatus("all");
    setSortBy("createdAt");
    setSortOrder("desc");
    setRegisteredFrom("");
    setRegisteredTo("");
    setLastLoginFrom("");
    setLastLoginTo("");
    setPage(1);
  }

  const columns: Column<AdminCustomerListItem>[] = [
    {
      key: "fullName",
      header: "Customer",
      render: (c) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff641c]/15 text-xs font-semibold text-[#ff8a26]">
            {getInitials(c.fullName)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-white">{c.fullName}</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <p className="truncate font-mono text-xs text-slate-400">
                {c?._id}
              </p>
              <CopyIdButton value={c.id} label="Copy customer ID" />
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Contact",
      render: (c) => (
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-200">{c.email}</p>
          <p className="truncate text-xs text-slate-400">
            {c.mobile ?? "Not provided"}
          </p>
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Registered",
      render: (c) => (
        <span className="text-sm text-slate-300">
          {formatDate(c.createdAt)}
        </span>
      ),
    },
    {
      key: "lastLoginAt",
      header: "Last Login",
      render: (c) => (
        <span className="whitespace-nowrap text-sm text-slate-300">
          {formatDateTime(c.lastLoginAt, "Not recorded")}
        </span>
      ),
    },
    {
      key: "purchasedBooksCount",
      header: "Owned / Paid",
      render: (c) => (
        <span className="text-sm text-slate-200">
          {c.purchasedBooksCount} owned · {c.paidPurchasesCount} paid
        </span>
      ),
    },
    {
      key: "totalSpent",
      header: "Total Spending",
      render: (c) => (
        <span className="text-sm font-medium text-slate-200">
          {formatInrFromPaise(c.totalSpent)}
        </span>
      ),
    },
    {
      key: "lastPurchaseAt",
      header: "Last Purchase",
      render: (c) => (
        <span className="text-sm text-slate-300">
          {formatDate(c.lastPurchaseAt, "Not recorded")}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (c) => (
        <button
          type="button"
          onClick={() => onSelectCustomer(c.id)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#192235] px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#ff641c]/50 hover:text-[#ff8a26]"
        >
          <Eye className="h-3.5 w-3.5 shrink-0" />
          View Profile
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Customers"
        description="View registered customers, login activity, ebook ownership, and verified spending."
      />

      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Customers"
            value={stats.totalCustomers}
            icon={<Users className="h-5 w-5" />}
          />
          <StatCard
            label="New Customers (30d)"
            value={stats.newCustomersLast30Days}
            icon={<UserPlus className="h-5 w-5" />}
          />
          <StatCard
            label="With Purchases"
            value={stats.customersWithPurchases}
            icon={<ShoppingBag className="h-5 w-5" />}
          />
          <StatCard
            label="Without Purchases"
            value={stats.customersWithoutPurchases}
            icon={<UserX className="h-5 w-5" />}
          />
        </div>
      )}

      <FilterBar>
        <div className="w-full sm:w-80">
          <SearchInput
            value={searchInput}
            onChange={setSearchInput}
            placeholder="Search name, email, phone, or ID"
          />
        </div>

        <select
          aria-label="Purchase status filter"
          value={purchaseStatus}
          onChange={(e) => {
            setPurchaseStatus(
              e.target.value as AdminCustomersQuery["purchaseStatus"],
            );
            setPage(1);
          }}
          className="rounded-lg border border-white/10 bg-[#192235] px-3 py-2 text-sm text-white"
        >
          <option value="all">All Customers</option>
          <option value="with_purchases">With Purchases</option>
          <option value="without_purchases">Without Purchases</option>
        </select>

        <select
          aria-label="Sort by"
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [by, ord] = e.target.value.split(":");
            setSortBy(by as AdminCustomersQuery["sortBy"]);
            setSortOrder(ord as AdminCustomersQuery["sortOrder"]);
            setPage(1);
          }}
          className="rounded-lg border border-white/10 bg-[#192235] px-3 py-2 text-sm text-white"
        >
          <option value="createdAt:desc">Newest Registered</option>
          <option value="createdAt:asc">Oldest Registered</option>
          <option value="lastLoginAt:desc">Recent Login</option>
          <option value="fullName:asc">Name (A-Z)</option>
          <option value="purchasedBooksCount:desc">Most Owned Ebooks</option>
        </select>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="registered-from"
            className="text-[11px] font-medium text-slate-400"
          >
            From Date
          </label>
          <input
            id="registered-from"
            type="date"
            aria-label="From Date"
            value={registeredFrom}
            onChange={(e) => {
              setRegisteredFrom(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-white/10 bg-[#192235] px-3 py-2 text-sm text-white"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="registered-to"
            className="text-[11px] font-medium text-slate-400"
          >
            To Date
          </label>
          <input
            id="registered-to"
            type="date"
            aria-label="To Date"
            value={registeredTo}
            onChange={(e) => {
              setRegisteredTo(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-white/10 bg-[#192235] px-3 py-2 text-sm text-white"
          />
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white"
        >
          Clear Filters
        </button>
      </FilterBar>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void fetchCustomers()} />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers found"
          description="Try adjusting your search query or filters."
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            data={customers}
            keyExtractor={(c) => c.id}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span>
                Showing{" "}
                <strong className="text-slate-200">
                  {total === 0 ? 0 : (page - 1) * limit + 1}–
                  {Math.min(page * limit, total)}
                </strong>{" "}
                of <strong className="text-slate-200">{total}</strong> customers
              </span>
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  aria-label="Page size"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded border border-white/10 bg-[#192235] px-2 py-1 text-white"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={total}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
}
