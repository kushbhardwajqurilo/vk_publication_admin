"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Upload,
  LogOut,
  KeyRound,
  TrendingUp,
  PackageCheck,
  PackageX
} from "lucide-react";
import {
  adminApi,
  AdminAnalytics,
  AdminDocument,
  AdminUser
} from "@/services/adminApi";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [documents, setDocuments] = useState<AdminDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("");
  const [description, setDescription] = useState("");
  const [pricingType, setPricingType] = useState<"free" | "paid">("free");
  const [price, setPrice] = useState("0");
  const [allowDownload, setAllowDownload] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwStatus, setPwStatus] = useState<string | null>(null);

  const [editingDoc, setEditingDoc] = useState<AdminDocument | null>(null);
  const [editPrice, setEditPrice] = useState("0");
  const [editAllowDownload, setEditAllowDownload] = useState(false);
  const [editStatus, setEditStatus] = useState<string | null>(null);

  async function loadDashboard() {
    try {
      const meRes = await adminApi.me();
      setAdmin(meRes.admin);
      const data = await adminApi.getAnalytics();
      setAnalytics(data.analytics);
      setDocuments(data.documents);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) {
      setUploadStatus("Please select a PDF/EPUB file and enter a title.");
      return;
    }
    const numericPrice = pricingType === "free" ? 0 : Number(price);
    if (pricingType === "paid" && (!numericPrice || numericPrice <= 0)) {
      setUploadStatus("Price must be greater than 0 for paid books.");
      return;
    }
    setUploadStatus("Uploading...");
    try {
      const { upload } = await adminApi.presignUpload();
      const publicId = await adminApi.uploadToCloudinary(file, upload);
      let coverImageUrl: string | undefined;
      if (coverFile) {
        const { upload: coverUpload } = await adminApi.presignCoverUpload();
        coverImageUrl = await adminApi.uploadCoverToCloudinary(coverFile, coverUpload);
      }
      const fileType = file.name.toLowerCase().endsWith(".epub") ? "epub" : "pdf";
      await adminApi.createDocument({
        title: title.trim(),
        author: author.trim() || "VK Publications",
        genre: genre.trim() || "General",
        description: description.trim(),
        publicId,
        fileType,
        coverImageUrl,
        pricingType,
        price: numericPrice,
        allowDownload
      });
      setTitle("");
      setAuthor("");
      setGenre("");
      setDescription("");
      setPricingType("free");
      setPrice("0");
      setFile(null);
      setCoverFile(null);
      setAllowDownload(false);
      setUploadStatus("File uploaded successfully.");
      await loadDashboard();
    } catch (err) {
      setUploadStatus(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwStatus(null);
    try {
      const res = await adminApi.changePassword({ currentPassword, newPassword });
      setPwStatus(res.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPwStatus(err instanceof Error ? err.message : "Failed to change password.");
    }
  }

  async function handleLogout() {
    await adminApi.logout();
    router.push("/login");
  }

  function startEdit(doc: AdminDocument) {
    setEditingDoc(doc);
    setEditPrice(String(doc.price ?? 0));
    setEditAllowDownload(doc.allowDownload);
    setEditStatus(null);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingDoc) return;
    const numericPrice = Number(editPrice) || 0;
    try {
      await adminApi.updateDocument(editingDoc.id, {
        pricingType: numericPrice > 0 ? "paid" : "free",
        price: numericPrice,
        allowDownload: editAllowDownload
      });
      setEditingDoc(null);
      await loadDashboard();
    } catch (err) {
      setEditStatus(err instanceof Error ? err.message : "Update failed.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center text-zinc-400 text-sm">
        Loading Admin Dashboard...
        {editingDoc && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-lg font-semibold">Edit: {editingDoc.title}</h3>
            <div>
              <label className="block text-sm text-zinc-300 mb-1">
                Price (₹) — set 0 for Free
              </label>
              <input
                type="number"
                min={0}
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={editAllowDownload}
                onChange={(e) => setEditAllowDownload(e.target.checked)}
              />
              Allow user download (uncheck for Read-only)
            </label>
            {editStatus && <p className="text-xs text-red-400">{editStatus}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-medium"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
    );
  }

  return (
    <main className="min-h-screen p-6 md:p-10 max-w-6xl mx-auto space-y-8">
      <header className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold">VK Publications Admin Panel</h1>
          <p className="text-sm text-zinc-400">
            Signed in as {admin?.fullName} ({admin?.email})
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-sm"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </header>

      {analytics && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-zinc-400" /> Total Files
            </div>
            <div className="text-2xl font-bold mt-1">{analytics.totalFiles}</div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <PackageCheck className="w-4 h-4 text-emerald-400" /> Files Sold
            </div>
            <div className="text-2xl font-bold mt-1 text-emerald-400">
              {analytics.filesSold}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <PackageX className="w-4 h-4 text-amber-400" /> Not Sold
            </div>
            <div className="text-2xl font-bold mt-1 text-amber-400">
              {analytics.filesNotSold}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-red-400" /> Total Revenue
            </div>
            <div className="text-2xl font-bold mt-1">₹{analytics.totalRevenue}</div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Upload className="w-5 h-5 text-red-500" /> Upload New PDF
          </h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-1">Pricing</label>
                <div className="flex items-center gap-3">
                  <select
                    value={pricingType}
                    onChange={(e) => {
                      const val = e.target.value as "free" | "paid";
                      setPricingType(val);
                      if (val === "free") setPrice("0");
                    }}
                    className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                  >
                    <option value="free">Free</option>
                    <option value="paid">Paid (Price)</option>
                  </select>
                  {pricingType === "paid" && (
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Amount (₹)"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="flex-1 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                    />
                  )}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-300 mb-1">Writer / Author Name</label>
                <input
                  type="text"
                  placeholder="e.g. R. Mehta"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-1">Type of Story (Genre)</label>
                <input
                  type="text"
                  placeholder="e.g. Mystery · Thriller"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-zinc-300 mb-1">Short Description</label>
              <textarea
                rows={2}
                placeholder="Brief summary about the story..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-zinc-300 mb-1">PDF or EPUB File</label>
                <input
                  type="file"
                  accept=".pdf,.epub,application/pdf,application/epub+zip"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm text-zinc-300"
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300 mb-1">Cover Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm text-zinc-300"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
              />
              Allow user download
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-medium"
            >
              Upload PDF
            </button>
            {uploadStatus && <p className="text-sm text-zinc-300">{uploadStatus}</p>}
          </form>
        </section>

        <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
          <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 space-y-2">
            <div>
              <div className="text-xs text-zinc-400">Current Login</div>
              <div className="text-sm font-medium mt-0.5">
                {admin?.lastLoginAt
                  ? new Date(admin.lastLoginAt).toLocaleString()
                  : "First session"}
              </div>
            </div>
            <div className="pt-2 border-t border-zinc-800">
              <div className="text-xs text-zinc-400">Previous Login</div>
              <div className="text-sm font-medium mt-0.5 text-zinc-300">
                {admin?.previousLoginAt
                  ? new Date(admin.previousLoginAt).toLocaleString()
                  : "No previous login"}
              </div>
            </div>
          </div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-red-500" /> Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-3">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password (min 8 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium"
            >
              Update Password
            </button>
            {pwStatus && <p className="text-xs text-zinc-300">{pwStatus}</p>}
          </form>
        </section>
      </div>

      <section className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Uploaded Files & Sales Status</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Sales Count</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Access</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td className="py-3 pr-4 font-medium">{doc.title}</td>
                  <td className="py-3 pr-4">
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-xs font-medium uppercase">
                      {doc.fileType ?? "pdf"}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{doc.price > 0 ? `₹${doc.price}` : "Free"}</td>
                  <td className="py-3 pr-4">{doc.salesCount}</td>
                  <td className="py-3 pr-4">
                    {doc.salesCount > 0 ? (
                      <span className="text-emerald-400">Sold</span>
                    ) : (
                      <span className="text-amber-400">Not Sold</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {doc.allowDownload ? "Downloadable" : "Read-only"}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => startEdit(doc)}
                      className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-zinc-500">
                    No files uploaded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {editingDoc && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-lg font-semibold">Edit: {editingDoc.title}</h3>
            <div>
              <label className="block text-sm text-zinc-300 mb-1">
                Price (₹) — set 0 for Free
              </label>
              <input
                type="number"
                min={0}
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={editAllowDownload}
                onChange={(e) => setEditAllowDownload(e.target.checked)}
              />
              Allow user download (uncheck for Read-only)
            </label>
            {editStatus && <p className="text-xs text-red-400">{editStatus}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDoc(null)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-medium"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
