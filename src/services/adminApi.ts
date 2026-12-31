const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  lastLoginAt?: string;
  previousLoginAt?: string;
}

export interface AdminDocument {
  id: string;
  title: string;
  fileType?: "pdf" | "epub";
  coverImageUrl?: string;
  price: number;
  salesCount: number;
  allowDownload: boolean;
  createdAt: string;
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
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers ?? {})
    }
  });
  const data = (await res.json().catch(() => ({}))) as T & { ok?: boolean; message?: string };
  if (!res.ok) {
    throw new Error(data.message || "Request failed.");
  }
  return data;
}

export const adminApi = {
  register: (payload: { fullName: string; email: string; password: string }) =>
    request<{ admin: AdminUser; message: string }>("/api/admin/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ admin: AdminUser; message: string }>("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  logout: () => request<{ message: string }>("/api/admin/auth/logout", { method: "POST" }),

  me: () => request<{ admin: AdminUser }>("/api/admin/auth/me", { method: "GET" }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ message: string }>("/api/admin/auth/change-password", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  forgotPassword: (email: string) =>
    request<{ message: string }>("/api/admin/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    }),

  resetPassword: (payload: { token: string; newPassword: string }) =>
    request<{ message: string }>("/api/admin/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  getAnalytics: () =>
    request<{ analytics: AdminAnalytics; documents: AdminDocument[] }>(
      "/api/admin/analytics",
      { method: "GET" }
    ),

  presignUpload: () =>
    request<{ upload: PresignedUpload }>("/api/admin/documents/presign-upload", {
      method: "POST"
    }),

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
      method: "POST"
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
    }
  ): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", upload.apiKey);
    formData.append("timestamp", String(upload.timestamp));
    formData.append("signature", upload.signature);
    formData.append("folder", upload.folder);
    formData.append("public_id", upload.publicId);

    const res = await fetch(upload.uploadUrl, { method: "POST", body: formData });
    if (!res.ok) throw new Error("Cover image upload failed.");
    const data = (await res.json()) as { secure_url: string };
    return data.secure_url;
  },

  async uploadToCloudinary(file: File, upload: PresignedUpload): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", upload.apiKey);
    formData.append("timestamp", String(upload.timestamp));
    formData.append("signature", upload.signature);
    formData.append("folder", upload.folder);
    formData.append("public_id", upload.publicId.replace(`${upload.folder}/`, ""));
    formData.append("type", upload.type);

    const res = await fetch(upload.uploadUrl, { method: "POST", body: formData });
    if (!res.ok) throw new Error("Cloudinary upload failed.");
    const data = (await res.json()) as { public_id: string };
    return data.public_id;
  },

  createDocument: (payload: {
    title: string;
    author?: string;
    genre?: string;
    description?: string;
    publicId: string;
    fileType?: "pdf" | "epub";
    coverImageUrl?: string;
    pricingType?: "free" | "paid";
    price: number;
    allowDownload: boolean;
  }) =>
    request<{ document: AdminDocument; message: string }>("/api/admin/documents", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  updateDocument: (
    id: string,
    payload: {
      title?: string;
      pricingType?: "free" | "paid";
      price?: number;
      allowDownload?: boolean;
    }
  ) =>
    request<{ document: AdminDocument; message: string }>(`/api/admin/documents/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    })
};
