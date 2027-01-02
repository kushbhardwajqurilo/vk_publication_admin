"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminApi } from "@/services/adminApi";
import { BrandLogo } from "@/components/crm/BrandLogo";
import { FormField } from "@/components/crm/FormField";

export default function AdminRegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await adminApi.register({ fullName: fullName.trim(), email: email.trim(), password });
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121827] p-7 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo subtitle="Admin CRM" />
          <h1 className="mt-5 text-xl font-bold text-[#f8fafc]">Create Admin Account</h1>
          <p className="mt-1 text-xs text-[#9aa4b7]">Register an administrator for VK Publications</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Full Name" required>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="VK Admin"
              className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2.5 text-sm text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#ff641c] focus:outline-none"
            />
          </FormField>

          <FormField label="Email Address" required>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vkpublications.com"
              className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2.5 text-sm text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#ff641c] focus:outline-none"
            />
          </FormField>

          <FormField label="Password" required hint="Minimum 8 characters">
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/10 bg-[#080b13] px-3.5 py-2.5 text-sm text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#ff641c] focus:outline-none"
            />
          </FormField>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#ff641c] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ff8a26] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="text-center text-xs text-[#9aa4b7]">
            Already have an account?{" "}
            <Link href="/login" className="text-[#ff8a26] hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
