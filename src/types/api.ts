export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION_ERROR"
  | "PAYMENT_ERROR"
  | "AI_ERROR"
  | "INTERNAL_ERROR";

export type ApiErrorPayload = {
  message: string;
  code: ApiErrorCode;
  details?: unknown;
};

export type Paginated<T> = {
  total: number;
  page: number;
  totalPages: number;
} & Record<string, unknown> & {
    // The backend uses a domain key: batches / orders / payments.
    items?: T[];
  };

export type Crop = {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
};

export type Batch = {
  _id: string;
  operatorId?: string;
  cropId: string | { _id: string; name: string };
  cropName: string;
  category: string;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  reservedKg?: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
};

export type Order = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  farmName: string;
  harvestDate: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  deliveryAddress?: string;
  deliveryDistrict?: string;
  createdAt: string;
};

export type CheckoutSession = {
  checkoutUrl: string;
  sessionId: string;
  orderId: string;
  tranId: string;
  amount: number;
  currency: string;
};

export type PaymentVerification = {
  orderId: string;
  batchId: string;
  status: string;
  paymentStatus: string;
  quantityKg: number;
  totalAmount: number;
  currency: string;
  batchTitle: string;
  cropName: string;
  tranId: string;
  checkoutSessionId?: string;
  paymentIntentId?: string;
  paidAt?: string | null;
  failureReason?: string | null;
};

export type AssistantBatch = {
  id: string;
  link: string;
  title: string;
  cropName: string;
  category: string;
  district: string;
  harvestDate: string;
  availableKg: number;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  operatorName: string;
  farmName: string;
};

export type AssistantResponse = {
  answer: string;
  intent: {
    crop?: string;
    district?: string;
    quantityKg?: number;
    harvestMonth?: string;
  };
  batches: AssistantBatch[];
  meta: { model: string; matched: number };
};

export type BatchPage = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};
