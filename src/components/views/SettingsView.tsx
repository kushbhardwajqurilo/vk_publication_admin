"use client";

import React, { useState } from "react";
import { adminApi, AdminUser } from "@/services/adminApi";
import { PageHeader } from "@/components/crm/PageHeader";
import { FormField } from "@/components/crm/FormField";

interface SettingsViewProps {
  admin: AdminUser;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function SettingsView({ admin, onNotify }: SettingsViewProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.changePassword({ currentPassword, newPassword });
      onNotify("success", res.message || "Password updated.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to update password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your admin profile and security credentials."
        breadcrumbs={[{ label: "Administration" }, { label: "Settings" }]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#121827] p-6 space-y-3">
          <h2 className="text-sm font-semibold text-[#f8fafc]">Admin Profile</h2>
          <div className="text-xs space-y-2 text-[#cbd5e1]">
            <p>
              <span className="text-[#9aa4b7]">Name:</span> {admin.fullName}
            </p>
            <p>
              <span className="text-[#9aa4b7]">Email:</span> {admin.email}
            </p>
            {admin.lastLoginAt && (
              <p>
                <span className="text-[#9aa4b7]">Last Login:</span>{" "}
                {new Date(admin.lastLoginAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-white/10 bg-[#121827] p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-[#f8fafc]">Change Password</h2>
          <FormField label="Current Password" required>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2 text-sm text-[#f8fafc] focus:border-[#ff641c] focus:outline-none"
            />
          </FormField>
          <FormField label="New Password" required hint="Minimum 8 characters">
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2 text-sm text-[#f8fafc] focus:border-[#ff641c] focus:outline-none"
            />
          </FormField>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#ff641c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff8a26] disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
