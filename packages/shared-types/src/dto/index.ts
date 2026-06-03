// ============================================================
// Magic2T — Shared DTO Interfaces
// Request/Response shapes for API communication
// ============================================================

import type {
  CurrencyCode,
  CustomerType,
  LeadSource,
  OrderChannel,
  PaymentMethod,
  UserRole,
} from '../enums';

// ---- Pagination ----

export interface IPaginationQuery {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface IPaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

// ---- Auth ----

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
  };
}

// ---- Users ----

export interface ICreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  phone?: string;
}

export interface IUpdateUserRequest {
  fullName?: string;
  role?: UserRole;
  phone?: string;
  isActive?: boolean;
}

// ---- Customers ----

export interface ICreateCustomerRequest {
  fullName: string;
  identityNumber?: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  residentialAddress: string;
  customerType: CustomerType;
  leadSource?: LeadSource;
  leadSourceRef?: string;
  shippingAddresses?: ICreateShippingAddressRequest[];
}

export interface ICreateShippingAddressRequest {
  recipientName: string;
  recipientPhone: string;
  address: string;
  ward?: string;
  district: string;
  province: string;
  isDefault?: boolean;
}

// ---- Orders ----

export interface ICreateOrderRequest {
  customerId: string;
  channel: OrderChannel;
  items: ICreateOrderItemRequest[];
  shippingAddressId: string;
  promotionId?: string;
  discountCode?: string;
  notes?: string;
  currency: CurrencyCode;
}

export interface ICreateOrderItemRequest {
  productVariantId: string;
  quantity: number;
}

// ---- Payments ----

export interface IUploadPaymentProofRequest {
  orderId: string;
  amount: number;
  currency: CurrencyCode;
  method: PaymentMethod;
  proofImageUrl: string;
  notes?: string;
}

// ---- API Response ----

export interface IApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
