import { z } from 'zod';

// ---- Auth ----

export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});

// ---- Users ----

export const createUserSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu tối thiểu 8 ký tự')
    .regex(/[A-Z]/, 'Mật khẩu cần ít nhất 1 chữ hoa')
    .regex(/[0-9]/, 'Mật khẩu cần ít nhất 1 số'),
  fullName: z.string().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
  role: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'ACCOUNTANT',
    'SALES',
    'WAREHOUSE',
    'CUSTOMER_CARE',
    'PARTNER',
  ]),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ').optional(),
});

// ---- Customers ----

export const shippingAddressSchema = z.object({
  recipientName: z.string().min(2, 'Tên người nhận tối thiểu 2 ký tự'),
  recipientPhone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ'),
  address: z.string().min(5, 'Địa chỉ tối thiểu 5 ký tự'),
  ward: z.string().optional(),
  district: z.string().min(1, 'Quận/Huyện là bắt buộc'),
  province: z.string().min(1, 'Tỉnh/Thành phố là bắt buộc'),
  isDefault: z.boolean().default(false),
});

export const createCustomerSchema = z.object({
  fullName: z.string().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
  identityNumber: z.string().optional(),
  phone: z.string().regex(/^0\d{9}$/, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ').optional(),
  dateOfBirth: z.string().datetime().optional(),
  residentialAddress: z.string().min(5, 'Địa chỉ tối thiểu 5 ký tự'),
  customerType: z.enum(['RETAIL', 'DEALER', 'GARAGE', 'ENTERPRISE', 'FRANCHISE']),
  leadSource: z
    .enum(['TIKTOK', 'ZALO', 'FACEBOOK', 'YOUTUBE', 'EXHIBITION', 'APP', 'DIRECT', 'REFERRAL'])
    .optional(),
  leadSourceRef: z.string().optional(),
  shippingAddresses: z.array(shippingAddressSchema).optional(),
});

// ---- Orders ----

export const createOrderItemSchema = z.object({
  productVariantId: z.string().uuid(),
  quantity: z.number().int().positive('Số lượng phải lớn hơn 0'),
});

export const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  channel: z.enum(['STOREFRONT', 'SALES_ASSISTED', 'PARTNER_PORTAL']),
  items: z.array(createOrderItemSchema).min(1, 'Đơn hàng cần ít nhất 1 sản phẩm'),
  shippingAddressId: z.string().uuid(),
  promotionId: z.string().uuid().optional(),
  discountCode: z.string().optional(),
  notes: z.string().max(500).optional(),
  currency: z.enum(['VND', 'USD']),
});

// ---- Pagination ----

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
});

// ---- Type exports ----

export type TLoginInput = z.infer<typeof loginSchema>;
export type TCreateUserInput = z.infer<typeof createUserSchema>;
export type TCreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type TCreateOrderInput = z.infer<typeof createOrderSchema>;
export type TPaginationInput = z.infer<typeof paginationSchema>;
