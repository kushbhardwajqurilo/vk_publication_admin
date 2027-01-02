"use client";

import React, { useMemo, useState } from "react";
import { PlusCircle, Pencil, Archive, BookOpen, CheckCircle2, Trash2 } from "lucide-react";
import { adminApi, AdminDocument, EbookStatus } from "@/services/adminApi";
import { PageHeader } from "@/components/crm/PageHeader";
import { FilterBar } from "@/components/crm/FilterBar";
import { SearchInput } from "@/components/crm/SearchInput";
import { DataTable, Column } from "@/components/crm/DataTable";
import { Pagination } from "@/components/crm/Pagination";
import { StatusBadge } from "@/components/crm/StatusBadge";
import { Drawer } from "@/components/crm/Drawer";
import { ConfirmDialog } from "@/components/crm/ConfirmDialog";
import { FormField } from "@/components/crm/FormField";
import { FileUploader } from "@/components/crm/FileUploader";
import { EmptyState } from "@/components/crm/States";

interface EbooksViewProps {
  documents: AdminDocument[];
  initialAddOpen?: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

const PAGE_SIZE = 10;
const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getDocFormats(doc: AdminDocument): ("pdf" | "epub")[] {
  if (doc.availableFormats && doc.availableFormats.length > 0) {
    return doc.availableFormats;
  }
  return [doc.fileType ?? "pdf"];
}

export function EbooksView({
  documents,
  initialAddOpen = false,
  onRefresh,
  onNotify
}: EbooksViewProps) {
  const [search, setSearch] = useState("");
  const [formatFilter, setFormatFilter] = useState<"all" | "pdf" | "epub">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | EbookStatus>("all");
  const [sortBy, setSortBy] = useState<"newest" | "sales" | "price-asc" | "price-desc">("newest");
  const [page, setPage] = useState(1);

  const [drawerOpen, setDrawerOpen] = useState(initialAddOpen);
  const [editingDoc, setEditingDoc] = useState<AdminDocument | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminDocument | null>(null);
  const [archiving, setArchiving] = useState(false);

  // Section 1 — Basic Information
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [author, setAuthor] = useState("VK Publications");
  const [publisher, setPublisher] = useState("VK Publications");
  const [language, setLanguage] = useState("English");
  const [genre, setGenre] = useState("General");
  const [description, setDescription] = useState("");

  // Section 2 — Cover Artwork
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [existingCoverUrl, setExistingCoverUrl] = useState<string | undefined>(undefined);

  // Section 3 — Digital Formats
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfAllowDownload, setPdfAllowDownload] = useState(false);
  const [removePdf, setRemovePdf] = useState(false);

  const [epubFile, setEpubFile] = useState<File | null>(null);
  const [epubAllowDownload, setEpubAllowDownload] = useState(false);
  const [removeEpub, setRemoveEpub] = useState(false);

  // Section 4 — Pricing and Publication
  const [isFree, setIsFree] = useState(true);
  const [price, setPrice] = useState("0");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents
      .filter((d) => {
        const fmts = getDocFormats(d);
        if (formatFilter !== "all" && !fmts.includes(formatFilter)) return false;
        const docStatus = d.status ?? "published";
        if (statusFilter !== "all" && docStatus !== statusFilter) return false;
        if (
          q &&
          !d.title.toLowerCase().includes(q) &&
          !(d.author ?? "").toLowerCase().includes(q) &&
          !(d.genre ?? "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "sales") return b.salesCount - a.salesCount;
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        const aTime = new Date(a.updatedAt ?? a.createdAt).getTime();
        const bTime = new Date(b.updatedAt ?? b.createdAt).getTime();
        return bTime - aTime;
      });
  }, [documents, search, formatFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function openAdd() {
    setEditingDoc(null);
    setTitle("");
    setSubtitle("");
    setAuthor("VK Publications");
    setPublisher("VK Publications");
    setLanguage("English");
    setGenre("General");
    setDescription("");
    setCoverFile(null);
    setExistingCoverUrl(undefined);
    setPdfFile(null);
    setPdfAllowDownload(false);
    setRemovePdf(false);
    setEpubFile(null);
    setEpubAllowDownload(false);
    setRemoveEpub(false);
    setIsFree(true);
    setPrice("0");
    setDrawerOpen(true);
  }

  function openEdit(doc: AdminDocument) {
    setEditingDoc(doc);
    setTitle(doc.title);
    setSubtitle(doc.subtitle ?? "");
    setAuthor(doc.author ?? "VK Publications");
    setPublisher(doc.publisher ?? "VK Publications");
    setLanguage(doc.language ?? "English");
    setGenre(doc.genre ?? "General");
    setDescription(doc.description ?? "");
    setCoverFile(null);
    setExistingCoverUrl(doc.coverImageUrl);
    setPdfFile(null);
    setPdfAllowDownload(doc.formats?.pdf?.allowDownload ?? (doc.fileType === "pdf" ? doc.allowDownload : false));
    setRemovePdf(false);
    setEpubFile(null);
    setEpubAllowDownload(doc.formats?.epub?.allowDownload ?? (doc.fileType === "epub" ? doc.allowDownload : false));
    setRemoveEpub(false);
    setIsFree((doc.price ?? 0) === 0);
    setPrice(String(doc.price ?? 0));
    setDrawerOpen(true);
  }

  function validateSelectedFile(file: File | null, expectedExt: ".pdf" | ".epub"): File | null {
    if (!file) return null;
    if (!file.name.toLowerCase().endsWith(expectedExt)) {
      onNotify("error", `Invalid file type. Please select a ${expectedExt.toUpperCase()} file.`);
      return null;
    }
    if (file.size > MAX_FILE_BYTES) {
      onNotify("error", `File "${file.name}" exceeds the 100 MB limit.`);
      return null;
    }
    return file;
  }

  async function saveEbook(targetStatus: EbookStatus) {
    if (!title.trim()) {
      onNotify("error", "Ebook title is required.");
      return;
    }
    const numericPrice = isFree ? 0 : Number(price);
    if (!isFree && (Number.isNaN(numericPrice) || numericPrice <= 0)) {
      onNotify("error", "Paid ebooks must have a price greater than ₹0.");
      return;
    }

    const hasExistingPdf = Boolean(editingDoc && getDocFormats(editingDoc).includes("pdf") && !removePdf);
    const hasExistingEpub = Boolean(editingDoc && getDocFormats(editingDoc).includes("epub") && !removeEpub);
    const willHavePdf = Boolean(pdfFile || hasExistingPdf);
    const willHaveEpub = Boolean(epubFile || hasExistingEpub);

    if (targetStatus === "published" && !willHavePdf && !willHaveEpub) {
      onNotify("error", "Upload at least one valid format (PDF or EPUB) before publishing.");
      return;
    }

    setSaving(true);
    try {
      let coverImageUrl: string | undefined = existingCoverUrl;
      if (coverFile) {
        const coverPresign = await adminApi.presignCoverUpload();
        coverImageUrl = await adminApi.uploadCoverToCloudinary(coverFile, coverPresign.upload);
      }

      const formatsPayload: {
        pdf?: { publicId?: string; originalFilename?: string; fileSize?: number; allowDownload?: boolean; remove?: boolean };
        epub?: { publicId?: string; originalFilename?: string; fileSize?: number; allowDownload?: boolean; remove?: boolean };
      } = {};

      if (pdfFile) {
        const presign = await adminApi.presignUpload();
        const publicId = await adminApi.uploadToCloudinary(pdfFile, presign.upload);
        formatsPayload.pdf = {
          publicId,
          originalFilename: pdfFile.name,
          fileSize: pdfFile.size,
          allowDownload: pdfAllowDownload
        };
      } else if (editingDoc && removePdf) {
        formatsPayload.pdf = { remove: true };
      } else if (editingDoc && hasExistingPdf) {
        formatsPayload.pdf = { allowDownload: pdfAllowDownload };
      }

      if (epubFile) {
        const presign = await adminApi.presignUpload();
        const publicId = await adminApi.uploadToCloudinary(epubFile, presign.upload);
        formatsPayload.epub = {
          publicId,
          originalFilename: epubFile.name,
          fileSize: epubFile.size,
          allowDownload: epubAllowDownload
        };
      } else if (editingDoc && removeEpub) {
        formatsPayload.epub = { remove: true };
      } else if (editingDoc && hasExistingEpub) {
        formatsPayload.epub = { allowDownload: epubAllowDownload };
      }

      if (editingDoc) {
        await adminApi.updateDocument(editingDoc.id, {
          title: title.trim(),
          subtitle: subtitle.trim(),
          author: author.trim() || "VK Publications",
          publisher: publisher.trim() || "VK Publications",
          language: language.trim() || "English",
          genre: genre.trim() || "General",
          description: description.trim(),
          coverImageUrl: coverImageUrl ?? "",
          pricingType: isFree ? "free" : "paid",
          price: numericPrice,
          status: targetStatus,
          formats: formatsPayload
        });
        onNotify("success", `Ebook "${title.trim()}" updated.`);
      } else {
        await adminApi.createDocument({
          title: title.trim(),
          subtitle: subtitle.trim(),
          author: author.trim() || "VK Publications",
          publisher: publisher.trim() || "VK Publications",
          language: language.trim() || "English",
          genre: genre.trim() || "General",
          description: description.trim(),
          coverImageUrl: coverImageUrl ?? "",
          pricingType: isFree ? "free" : "paid",
          price: numericPrice,
          status: targetStatus === "draft" ? "draft" : "published",
          formats: {
            ...(formatsPayload.pdf?.publicId
              ? {
                  pdf: {
                    publicId: formatsPayload.pdf.publicId,
                    originalFilename: formatsPayload.pdf.originalFilename,
                    fileSize: formatsPayload.pdf.fileSize,
                    allowDownload: pdfAllowDownload
                  }
                }
              : {}),
            ...(formatsPayload.epub?.publicId
              ? {
                  epub: {
                    publicId: formatsPayload.epub.publicId,
                    originalFilename: formatsPayload.epub.originalFilename,
                    fileSize: formatsPayload.epub.fileSize,
                    allowDownload: epubAllowDownload
                  }
                }
              : {})
          }
        });
        onNotify(
          "success",
          targetStatus === "draft"
            ? `Ebook "${title.trim()}" saved as draft.`
            : `Ebook "${title.trim()}" published.`
        );
      }

      setDrawerOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save ebook.");
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      await adminApi.updateDocument(archiveTarget.id, { status: "archived" });
      onNotify("success", `Ebook "${archiveTarget.title}" archived. Existing owners retain access.`);
      setArchiveTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to archive ebook.");
    } finally {
      setArchiving(false);
    }
  }

  const columns: Column<AdminDocument>[] = [
    {
      key: "title",
      header: "Ebook",
      render: (doc) => (
        <div className="flex items-center gap-3">
          {doc.coverImageUrl ? (
            <img
              src={doc.coverImageUrl}
              alt={doc.title}
              className="h-12 w-9 shrink-0 rounded border border-slate-700 object-cover"
            />
          ) : (
            <div className="flex h-12 w-9 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-500">
              <BookOpen className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium text-white">{doc.title}</p>
            <p className="truncate text-xs text-slate-400">
              {doc.author ?? "VK Publications"} · {doc.genre ?? "General"} · {doc.language ?? "English"}
            </p>
          </div>
        </div>
      )
    },
    {
      key: "formats",
      header: "Formats",
      render: (doc) => (
        <div className="flex flex-wrap gap-1.5">
          {getDocFormats(doc).map((fmt) => (
            <StatusBadge
              key={fmt}
              tone={fmt === "epub" ? "warning" : "info"}
            >
              {fmt.toUpperCase()}
            </StatusBadge>
          ))}
        </div>
      )
    },
    {
      key: "price",
      header: "Price",
      render: (doc) => (
        <span className="font-semibold text-white">
          {doc.price === 0 ? "Free" : `₹${doc.price}`}
        </span>
      )
    },
    {
      key: "status",
      header: "Status",
      render: (doc) => {
        const st = doc.status ?? "published";
        const tone = st === "published" ? "success" : st === "draft" ? "warning" : "neutral";
        return <StatusBadge tone={tone}>{st.charAt(0).toUpperCase() + st.slice(1)}</StatusBadge>;
      }
    },
    {
      key: "sales",
      header: "Sales",
      render: (doc) => <span className="text-slate-300">{doc.salesCount}</span>
    },
    {
      key: "updated",
      header: "Updated",
      render: (doc) => (
        <span className="text-xs text-slate-400">
          {new Date(doc.updatedAt ?? doc.createdAt).toLocaleDateString()}
        </span>
      )
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (doc) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(doc)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            title="Edit Ebook"
          >
            <Pencil className="h-4 w-4" />
          </button>
          {(doc.status ?? "published") !== "archived" && (
            <button
              type="button"
              onClick={() => setArchiveTarget(doc)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-amber-500/10 hover:text-amber-400"
              title="Archive Ebook"
            >
              <Archive className="h-4 w-4" />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Ebooks"
        description="Manage canonical multi-format ebooks, pricing, and publication status."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#ff641c] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ff7a3d]"
          >
            <PlusCircle className="h-4 w-4" />
            Add Ebook
          </button>
        }
      />

      <FilterBar>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by title, author, or category..."
        />
        <select
          value={formatFilter}
          onChange={(e) => {
            setFormatFilter(e.target.value as "all" | "pdf" | "epub");
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-[#ff641c] focus:outline-none"
        >
          <option value="all">All Formats</option>
          <option value="pdf">Has PDF</option>
          <option value="epub">Has EPUB</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "all" | EbookStatus);
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-[#ff641c] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 focus:border-[#ff641c] focus:outline-none"
        >
          <option value="newest">Recently Updated</option>
          <option value="sales">Best Selling</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </FilterBar>

      <DataTable
        columns={columns}
        data={paginated}
        keyExtractor={(d) => d.id}
        emptyState={
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No ebooks found"
            description="Try adjusting your search or filters, or add a new multi-format ebook."
          />
        }
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setPage}
      />

      <Drawer
        open={drawerOpen}
        onClose={() => !saving && setDrawerOpen(false)}
        title={editingDoc ? `Edit Ebook: ${editingDoc.title}` : "Add Multi-Format Ebook"}
        subtitle="One canonical ebook, one price, multiple protected formats."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveEbook("published");
          }}
          className="space-y-6"
        >
          {/* Section 1: Basic Information */}
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Basic Information
            </h3>
            <FormField label="Title" required>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g. Modern Indian History"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
              />
            </FormField>
            <FormField label="Subtitle">
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Optional subtitle"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
              />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Author">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
                />
              </FormField>
              <FormField label="Publisher">
                <input
                  type="text"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Category / Genre">
                <input
                  type="text"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
                />
              </FormField>
              <FormField label="Language">
                <input
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
                />
              </FormField>
            </div>
            <FormField label="Description">
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Book synopsis..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
              />
            </FormField>
          </div>

          {/* Section 2: Cover Artwork */}
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              2. Cover Artwork
            </h3>
            {existingCoverUrl && !coverFile && (
              <div className="flex items-center gap-3">
                <img
                  src={existingCoverUrl}
                  alt="Current cover"
                  className="h-16 w-12 rounded border border-slate-700 object-cover"
                />
                <span className="text-xs text-slate-400">Current cover image</span>
              </div>
            )}
            <FileUploader
              label={existingCoverUrl ? "Replace Cover Image" : "Upload Cover Image"}
              accept="image/*"
              file={coverFile}
              onChange={setCoverFile}
              helperText="Recommended 2:3 aspect ratio (JPG, PNG, WebP)"
            />
          </div>

          {/* Section 3: Digital Formats */}
          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              3. Digital Formats (Upload PDF, EPUB, or Both)
            </h3>

            {/* PDF */}
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white">PDF Format</span>
                {editingDoc && getDocFormats(editingDoc).includes("pdf") && !removePdf && !pdfFile && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                    </span>
                    <button
                      type="button"
                      onClick={() => setRemovePdf(true)}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      <Trash2 className="inline h-3 w-3" /> Remove
                    </button>
                  </div>
                )}
              </div>
              <FileUploader
                label={pdfFile ? `${pdfFile.name} (${formatBytes(pdfFile.size)})` : "Select PDF file"}
                accept=".pdf,application/pdf"
                file={pdfFile}
                onChange={(f) => {
                  const valid = validateSelectedFile(f, ".pdf");
                  setPdfFile(valid);
                  if (valid) setRemovePdf(false);
                }}
                helperText="Max 100 MB · .pdf"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={pdfAllowDownload}
                  onChange={(e) => setPdfAllowDownload(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-[#ff641c]"
                />
                Allow PDF download for owners
              </label>
            </div>

            {/* EPUB */}
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white">EPUB Format</span>
                {editingDoc && getDocFormats(editingDoc).includes("epub") && !removeEpub && !epubFile && (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                    </span>
                    <button
                      type="button"
                      onClick={() => setRemoveEpub(true)}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      <Trash2 className="inline h-3 w-3" /> Remove
                    </button>
                  </div>
                )}
              </div>
              <FileUploader
                label={epubFile ? `${epubFile.name} (${formatBytes(epubFile.size)})` : "Select EPUB file"}
                accept=".epub,application/epub+zip"
                file={epubFile}
                onChange={(f) => {
                  const valid = validateSelectedFile(f, ".epub");
                  setEpubFile(valid);
                  if (valid) setRemoveEpub(false);
                }}
                helperText="Max 100 MB · .epub"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={epubAllowDownload}
                  onChange={(e) => setEpubAllowDownload(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-[#ff641c]"
                />
                Allow EPUB download for owners
              </label>
            </div>
          </div>

          {/* Section 4: Pricing & Publication */}
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              4. Pricing & Publication
            </h3>
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => {
                  setIsFree(e.target.checked);
                  if (e.target.checked) setPrice("0");
                }}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-[#ff641c]"
              />
              Free Ebook (₹0)
            </label>
            {!isFree && (
              <FormField label="Single Price (INR ₹)" required>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-[#ff641c] focus:outline-none"
                />
              </FormField>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveEbook("draft")}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Save Draft
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#ff641c] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#ff7a3d] disabled:opacity-50"
            >
              {saving ? "Saving..." : editingDoc ? "Save & Publish" : "Publish Ebook"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Ebook"
        description={`Archive "${archiveTarget?.title}"? It will be hidden from the public catalog and new purchases, while existing owners retain full access.`}
        confirmLabel={archiving ? "Archiving..." : "Archive Ebook"}
        onCancel={() => setArchiveTarget(null)}
        onConfirm={() => void handleArchive()}
      />
    </div>
  );
}
