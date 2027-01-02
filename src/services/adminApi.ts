const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  lastLoginAt?: string;
  previousLoginAt?: string;
}

export type EbookFormat = "pdf" | "epub";
export type EbookStatus = "draft" | "published" | "archived";

export interface AdminFormatMeta {
  format: EbookFormat;
  originalFilename?: string;
  mimeType: string;
  fileSize?: number;
  allowDownload: boolean;
  uploadedAt: string;
  version: number;
  status: "ready" | "processing" | "failed";
}

export interface AdminDocument {
  id: string;
  title: string;
  slug?: string;
  subtitle?: string;
  author?: string;
  publisher?: string;
  language?: string;
  genre?: string;
  description?: string;
  fileType?: EbookFormat;
  availableFormats?: EbookFormat[];
  formats?: Partial<Record<EbookFormat, AdminFormatMeta>>;
  coverImageUrl?: string;
  price: number;
  currency?: string;
  status?: EbookStatus;
  salesCount: number;
  allowDownload: boolean;
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string;
}

export interface AdminAnalytics {
  totalFiles: number;
  filesSold: number;
  filesNotSold: number;
  totalSalesCount: number;
  totalRevenue: number;
}

export interface PresignedUpload {
  uploadUrl: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  type: "authenticated";
}

async function request<T>(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(options.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & {
    ok?: boolean;
    message?: string;
  };
  if (!res.ok) {
    throw new Error(data.message || "Request failed.");
  }
  return data;
}

export const adminApi = {
  register: (payload: { fullName: string; email: string; password: string }) =>
    request<{ admin: AdminUser; message: string }>("/api/admin/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ admin: AdminUser; message: string }>("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ message: string }>("/api/admin/auth/logout", { method: "POST" }),

  me: () =>
    request<{ admin: AdminUser }>("/api/admin/auth/me", { method: "GET" }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ message: string }>("/api/admin/auth/change-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/api/admin/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: { token: string; newPassword: string }) =>
    request<{ message: string }>("/api/admin/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getAnalytics: () =>
    request<{ analytics: AdminAnalytics; documents: AdminDocument[] }>(
      "/api/admin/analytics",
      { method: "GET" },
    ),

  presignUpload: () =>
    request<{ upload: PresignedUpload }>(
      "/api/admin/documents/presign-upload",
      {
        method: "POST",
      },
    ),

  presignCoverUpload: () =>
    request<{
      upload: {
        uploadUrl: string;
        apiKey: string;
        timestamp: number;
        signature: string;
        folder: string;
        publicId: string;
      };
    }>("/api/admin/documents/presign-cover", {
      method: "POST",
    }),

  async uploadCoverToCloudinary(
    file: File,
    upload: {
      uploadUrl: string;
      apiKey: string;
      timestamp: number;
      signature: string;
      folder: string;
      publicId: string;
    },
  ): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", upload.apiKey);
    formData.append("timestamp", String(upload.timestamp));
    formData.append("signature", upload.signature);
    formData.append("folder", upload.folder);
    formData.append("public_id", upload.publicId);

    const res = await fetch(upload.uploadUrl, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Cover image upload failed.");
    const data = (await res.json()) as { secure_url: string };
    return data.secure_url;
  },

  async uploadToCloudinary(
    file: File,
    upload: PresignedUpload,
  ): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", upload.apiKey);
    formData.append("timestamp", String(upload.timestamp));
    formData.append("signature", upload.signature);
    formData.append("folder", upload.folder);
    formData.append(
      "public_id",
      upload.publicId.replace(`${upload.folder}/`, ""),
    );
    formData.append("type", upload.type);

    const res = await fetch(upload.uploadUrl, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Cloudinary upload failed.");
    const data = (await res.json()) as { public_id: string };
    return data.public_id;
  },

  createDocument: (payload: {
    title: string;
    subtitle?: string;
    author?: string;
    publisher?: string;
    language?: string;
    genre?: string;
    description?: string;
    coverImageUrl?: string;
    pricingType?: "free" | "paid";
    price: number;
    status?: "draft" | "published";
    formats?: {
      pdf?: { publicId: string; originalFilename?: string; fileSize?: number; allowDownload?: boolean };
      epub?: { publicId: string; originalFilename?: string; fileSize?: number; allowDownload?: boolean };
    };
    publicId?: string;
    fileType?: "pdf" | "epub";
    allowDownload?: boolean;
  }) =>
    request<{ document: AdminDocument; message: string }>(
      "/api/admin/documents",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    ),

  updateDocument: (
    id: string,
    payload: {
      title?: string;
      subtitle?: string;
      author?: string;
      publisher?: string;
      language?: string;
      genre?: string;
      description?: string;
      coverImageUrl?: string;
      pricingType?: "free" | "paid";
      price?: number;
      status?: EbookStatus;
      allowDownload?: boolean;
      formats?: {
        pdf?: { publicId?: string; originalFilename?: string; fileSize?: number; allowDownload?: boolean; remove?: boolean };
        epub?: { publicId?: string; originalFilename?: string; fileSize?: number; allowDownload?: boolean; remove?: boolean };
      };
    },
  ) =>
    request<{ document: AdminDocument; message: string }>(
      `/api/admin/documents/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    ),

  getCustomers: (params: AdminCustomersQuery = {}) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.search) qs.set("search", params.search);
    if (params.sortBy) qs.set("sortBy", params.sortBy);
    if (params.sortOrder) qs.set("sortOrder", params.sortOrder);
    if (params.purchaseStatus && params.purchaseStatus !== "all") {
      qs.set("purchaseStatus", params.purchaseStatus);
    }
    if (params.registeredFrom) qs.set("registeredFrom", params.registeredFrom);
    if (params.registeredTo) qs.set("registeredTo", params.registeredTo);
    if (params.lastLoginFrom) qs.set("lastLoginFrom", params.lastLoginFrom);
    if (params.lastLoginTo) qs.set("lastLoginTo", params.lastLoginTo);
    const queryStr = qs.toString();
    return request<AdminCustomersResponse>(
      `/api/admin/customers${queryStr ? `?${queryStr}` : ""}`,
      { method: "GET" },
    );
  },

  getCustomerDetails: (customerId: string) =>
    request<AdminCustomerDetailResponse>(
      `/api/admin/customers/${encodeURIComponent(customerId)}`,
      { method: "GET" },
    ),
};

export interface AdminCustomersQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "createdAt" | "lastLoginAt" | "fullName" | "purchasedBooksCount";
  sortOrder?: "asc" | "desc";
  purchaseStatus?: "all" | "with_purchases" | "without_purchases";
  registeredFrom?: string;
  registeredTo?: string;
  lastLoginFrom?: string;
  lastLoginTo?: string;
}

export interface AdminCustomerListItem {
  _id: string;
  id: string;
  fullName: string;
  email: string;
  mobile: string | null;
  createdAt: string;
  updatedAt: string | null;
  lastLoginAt: string | null;
  purchasedBooksCount: number;
  paidPurchasesCount: number;
  totalSpent: number | null;
  lastPurchaseAt: string | null;
}

export interface AdminCustomerStats {
  totalCustomers: number;
  newCustomersLast30Days: number;
  customersWithPurchases: number;
  customersWithoutPurchases: number;
  totalSpendingPaise: number;
}

export interface AdminCustomersResponse {
  ok: boolean;
  stats: AdminCustomerStats;
  customers: AdminCustomerListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminCustomerDetailResponse {
  ok: boolean;
  customer: {
    id: string;
    fullName: string;
    email: string;
    mobile: string | null;
    createdAt: string;
    updatedAt: string | null;
    lastLoginAt: string | null;
    lastPurchaseDate: string | null;
    stats: {
      totalOwnedEbooks: number;
      totalPaidPurchases: number;
      freeAcquisitionsCount: number;
      totalOrders: number;
      totalHistoricalSpending: number | null;
      needsReconciliationCount: number;
    };
  };
  purchasedEbooks: Array<{
    documentId: string;
    title: string;
    author: string | null;
    fileType: "pdf" | "epub" | null;
    coverImageUrl: string | null;
    acquisitionDate: string | null;
    originalPurchaseAmount: number | null;
    currency: string | null;
    acquisitionType: "paid" | "free" | "unrecorded";
    ownershipStatus: "owned";
  }>;
  transactions: Array<{
    orderId: string;
    documentId: string;
    ebookTitle: string;
    amount: number;
    currency: string;
    paymentState: "created" | "verified";
    fulfillmentState: "pending" | "retry" | "completed" | "manual" | null;
    needsReconciliation: boolean;
    transactionDate: string | null;
    fulfilledAt: string | null;
  }>;
  activity: Array<{
    type: string;
    timestamp: string;
    description: string;
  }>;
}
