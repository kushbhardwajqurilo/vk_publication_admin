"use client";

import React, { useState } from "react";
import Link from "next/link";
import { adminApi } from "@/services/adminApi";
import { BrandLogo } from "@/components/crm/BrandLogo";
import { FormField } from "@/components/crm/FormField";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset">("request");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await adminApi.forgotPassword(email.trim());
      setMessage(res.message || "Reset instructions sent.");
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await adminApi.resetPassword({ token: token.trim(), newPassword });
      setMessage(res.message || "Password reset successful. You can now sign in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121827] p-7 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo subtitle="Admin CRM" />
          <h1 className="mt-5 text-xl font-bold text-[#f8fafc]">Reset Password</h1>
          <p className="mt-1 text-xs text-[#9aa4b7]">
            {step === "request"
              ? "Enter your admin email to receive a reset token"
              : "Enter your reset token and new password"}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            {message}
          </div>
        )}

        {step === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <FormField label="Admin Email" required>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vkpublications.com"
                className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2.5 text-sm text-[#f8fafc] focus:border-[#ff641c] focus:outline-none"
              />
            </FormField>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#ff641c] py-2.5 text-sm font-semibold text-white hover:bg-[#ff8a26] disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Reset Token"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <FormField label="Reset Token" required>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2.5 text-sm text-[#f8fafc] focus:border-[#ff641c] focus:outline-none"
              />
            </FormField>
            <FormField label="New Password" required hint="Minimum 8 characters">
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2.5 text-sm text-[#f8fafc] focus:border-[#ff641c] focus:outline-none"
              />
            </FormField>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#ff641c] py-2.5 text-sm font-semibold text-white hover:bg-[#ff8a26] disabled:opacity-50"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-[#9aa4b7]">
          <Link href="/login" className="text-[#ff8a26] hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
