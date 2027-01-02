"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, AdminAnalytics, AdminDocument, AdminUser } from "@/services/adminApi";
import { AppSidebar, NAV_GROUPS, NavSectionId } from "@/components/crm/AppSidebar";
import { AppHeader } from "@/components/crm/AppHeader";
import { Toast, ToastMessage } from "@/components/crm/Toast";
import { ErrorState, LoadingSkeleton } from "@/components/crm/States";
import { DashboardView } from "@/components/views/DashboardView";
import { EbooksView } from "@/components/views/EbooksView";
import { AnalyticsView } from "@/components/views/AnalyticsView";
import { CustomersView } from "@/components/views/CustomersView";
import { CustomerDetailView } from "@/components/views/CustomerDetailView";
import { SettingsView } from "@/components/views/SettingsView";
import { PlannedFeatureView } from "@/components/views/PlannedFeatureView";

export default function AdminCrmPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [documents, setDocuments] = useState<AdminDocument[]>([]);

  const [activeSection, setActiveSection] = useState<NavSectionId>("dashboard");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((type: "success" | "error", text: string) => {
    setToast({ id: String(Date.now()), type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadData = useCallback(async () => {
    setDataLoading(true);
    setError(null);
    try {
      const res = await adminApi.getAnalytics();
      setAnalytics(res.analytics);
      setDocuments(res.documents);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics.");
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await adminApi.me();
        if (!mounted) return;
        setAdmin(res.admin);
        await loadData();
      } catch {
        if (mounted) router.replace("/login");
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadData, router]);

  async function handleLogout() {
    try {
      await adminApi.logout();
    } finally {
      router.replace("/login");
    }
  }

  if (authLoading || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingSkeleton rows={4} />
        </div>
      </main>
    );
  }

  const activeMeta = NAV_GROUPS.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.title }))
  ).find((i) => i.id === activeSection);

  return (
    <div className="flex min-h-screen">
      <AppSidebar
        active={activeSection}
        onSelect={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          admin={admin}
          sectionTitle={activeMeta?.label ?? "Dashboard"}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenSettings={() => setActiveSection("settings")}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {error ? (
              <ErrorState message={error} onRetry={loadData} />
            ) : activeSection === "dashboard" ? (
              <DashboardView
                analytics={analytics}
                documents={documents}
                loading={dataLoading}
                onNavigate={setActiveSection}
              />
            ) : activeSection === "ebooks" || activeSection === "add-ebook" ? (
              <EbooksView
                documents={documents}
                initialAddOpen={activeSection === "add-ebook"}
                onRefresh={loadData}
                onNotify={notify}
              />
            ) : activeSection === "customers" ? (
              selectedCustomerId ? (
                <CustomerDetailView
                  customerId={selectedCustomerId}
                  onBack={() => setSelectedCustomerId(null)}
                />
              ) : (
                <CustomersView onSelectCustomer={(id) => setSelectedCustomerId(id)} />
              )
            ) : activeSection === "analytics" ? (
              <AnalyticsView analytics={analytics} documents={documents} />
            ) : activeSection === "settings" ? (
              <SettingsView admin={admin} onNotify={notify} />
            ) : (
              <PlannedFeatureView
                group={activeMeta?.group ?? "CRM"}
                title={activeMeta?.label ?? "Planned Module"}
                description="Upcoming VK Publications CRM capability."
              />
            )}
          </div>
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
