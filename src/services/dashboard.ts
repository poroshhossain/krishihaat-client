import { getBackendToken } from "@/lib/auth-utils";
import { apiRequest } from "@/services/api";
import type { Crop, Order, PaymentVerification, CheckoutSession } from "@/types/api";

export type BuyerStats = {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
};

export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
};

export type BatchSummary = {
  totalOrders: number;
  totalKgSold: number;
  kgRemaining: number;
  revenue: number;
};

export type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  waitingForVerification: number;
  totalBatches: number;
  totalValidRevenue: number;
  chart: Array<{ label: string; revenue: number }>;
  revenueByCategory: Array<{ label: string; revenue: number }>;
};

export type SafeUserRow = {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image?: string;
  role: "user" | "operator" | "admin";
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
  createdAt: string;
};

export type PageResult<T> = {
  total: number;
  page: number;
  totalPages: number;
} & Record<string, unknown> & {
  items?: T[];
  orders?: T[];
  payments?: T[];
  users?: T[];
  batches?: T[];
};

export type AdminBatchRow = {
  _id: string;
  title: string;
  cropName: string;
  crop: string;
  category: string;
  district: string;
  harvestDate: string;
  status: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  operatorName: string;
  operatorEmail: string;
  operator: string;
  farmName: string;
  image?: string;
};

async function token() {
  return (await getBackendToken()) ?? undefined;
}

const extract = <T>(result: PageResult<T>, key: string): T[] =>
  (result[key] as T[] | undefined) ?? result.items ?? [];

export const dashboardApi = {
  getBuyerStats: async () => apiRequest<BuyerStats>("/users/stats", { token: await token() }),
  getMyOrders: async (params: { page?: number; limit?: number; status?: string } = {}) => {
    const result = await apiRequest<PageResult<Order>>("/orders/my", {
      token: await token(),
      query: { page: params.page, limit: params.limit, status: params.status },
    });
    return { rows: extract(result, "orders"), total: result.total, page: result.page, totalPages: result.totalPages };
  },
  getMyPayments: async (params: { page?: number; limit?: number; status?: string } = {}) => {
    const result = await apiRequest<PageResult<Record<string, unknown>>>("/payments/my", {
      token: await token(),
      query: { page: params.page, limit: params.limit, status: params.status },
    });
    return { rows: extract(result, "payments"), total: result.total, page: result.page, totalPages: result.totalPages };
  },
  getOperatorStats: async () => apiRequest<OperatorStats>("/operator/dashboard", { token: await token() }),
  getBatchSummary: async (id: string) =>
    apiRequest<BatchSummary>(`/operator/batches/${id}/summary`, { token: await token() }),
  verifyPayment: async (orderId: string) =>
    apiRequest<PaymentVerification>(`/payments/verify/${orderId}`, { token: await token() }),
  createCheckoutSession: async (orderId: string) =>
    apiRequest<CheckoutSession>("/payments/checkout-session", {
      method: "POST",
      token: await token(),
      body: { orderId },
    }),
  getAdminStats: async () => apiRequest<AdminStats>("/admin/stats", { token: await token() }),
  getAdminUsers: async (params: { page?: number; limit?: number; role?: string; search?: string } = {}) => {
    const result = await apiRequest<PageResult<SafeUserRow>>("/admin/users", {
      token: await token(),
      query: { page: params.page, limit: params.limit, role: params.role, search: params.search },
    });
    const rows = extract(result, "users").map((row) => ({
      ...row,
      id: row.id || row._id || "",
    }));
    return { rows, total: result.total, page: result.page, totalPages: result.totalPages };
  },
  getAdminBatches: async (params: { page?: number; limit?: number; status?: string } = {}) => {
    const result = await apiRequest<PageResult<AdminBatchRow>>("/admin/batches", {
      token: await token(),
      query: { page: params.page, limit: params.limit, status: params.status },
    });
    return { rows: extract(result, "batches"), total: result.total, page: result.page, totalPages: result.totalPages };
  },
  getAdminPayments: async (params: { page?: number; limit?: number; status?: string } = {}) => {
    const result = await apiRequest<PageResult<Record<string, unknown>>>("/admin/payments", {
      token: await token(),
      query: { page: params.page, limit: params.limit, status: params.status },
    });
    return { rows: extract(result, "payments"), total: result.total, page: result.page, totalPages: result.totalPages };
  },
  verifyUser: async (id: string, isVerified: boolean) =>
    apiRequest(`/admin/users/${id}/verify`, { method: "PATCH", token: await token(), body: { isVerified } }),
  createCrop: async (data: Record<string, unknown>) =>
    apiRequest<Crop>("/crops", { method: "POST", token: await token(), body: data }),
  updateCrop: async (id: string, data: Record<string, unknown>) =>
    apiRequest<Crop>(`/crops/${id}`, { method: "PATCH", token: await token(), body: data }),
  deleteCrop: async (id: string) =>
    apiRequest(`/crops/${id}`, { method: "DELETE", token: await token() }),
};
