// ============================================================
// Magic2T — Shared Enums
// Single source of truth for all enum types across FE & BE
// ============================================================

/** User roles for RBAC */
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  ACCOUNTANT = 'ACCOUNTANT',
  SALES = 'SALES',
  WAREHOUSE = 'WAREHOUSE',
  CUSTOMER_CARE = 'CUSTOMER_CARE',
  PARTNER = 'PARTNER',
}

/** Customer classification */
export enum CustomerType {
  RETAIL = 'RETAIL',
  DEALER = 'DEALER',
  GARAGE = 'GARAGE',
  ENTERPRISE = 'ENTERPRISE',
  FRANCHISE = 'FRANCHISE',
}

/** Lead acquisition channel */
export enum LeadSource {
  TIKTOK = 'TIKTOK',
  ZALO = 'ZALO',
  FACEBOOK = 'FACEBOOK',
  YOUTUBE = 'YOUTUBE',
  EXHIBITION = 'EXHIBITION',
  APP = 'APP',
  DIRECT = 'DIRECT',
  REFERRAL = 'REFERRAL',
}

/** Product engine type classification */
export enum EngineType {
  TWO_STROKE = 'TWO_STROKE',
  FOUR_STROKE = 'FOUR_STROKE',
}

/** Product classification type */
export enum ProductType {
  FINISHED_GOOD = 'FINISHED_GOOD',
  RAW_MATERIAL = 'RAW_MATERIAL',
  PACKAGING = 'PACKAGING',
  TOOL = 'TOOL',
}

/** Product application category */
export enum ProductApplication {
  CHAINSAW = 'CHAINSAW',
  LAWN_MOWER = 'LAWN_MOWER',
  LEAF_BLOWER = 'LEAF_BLOWER',
  MOTORCYCLE_2T = 'MOTORCYCLE_2T',
  BOAT_2T = 'BOAT_2T',
  CART_GO_2T = 'CART_GO_2T',
  FERTILIZER_SPREADER = 'FERTILIZER_SPREADER',
  MOTORCYCLE_4T = 'MOTORCYCLE_4T',
  BIG_BIKE_4T = 'BIG_BIKE_4T',
  CAR_4T = 'CAR_4T',
  GENERATOR_4T = 'GENERATOR_4T',
}

/** Order lifecycle status */
export enum OrderStatus {
  DRAFT = 'DRAFT',
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PAYMENT_UPLOADED = 'PAYMENT_UPLOADED',
  PAYMENT_VERIFIED = 'PAYMENT_VERIFIED',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  PICKING = 'PICKING',
  PICK_VERIFIED = 'PICK_VERIFIED',
  PACKED = 'PACKED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED',
}

/** Order creation channel */
export enum OrderChannel {
  STOREFRONT = 'STOREFRONT',
  SALES_ASSISTED = 'SALES_ASSISTED',
  PARTNER_PORTAL = 'PARTNER_PORTAL',
}

/** Payment method */
export enum PaymentMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  CASH = 'CASH',
  COD = 'COD',
}

/** Payment status */
export enum PaymentStatus {
  PENDING = 'PENDING',
  UPLOADED = 'UPLOADED',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  REFUNDED = 'REFUNDED',
}

/** Stock movement type */
export enum StockMovementType {
  PURCHASE_IN = 'PURCHASE_IN',
  PRODUCTION_IN = 'PRODUCTION_IN',
  SALE_OUT = 'SALE_OUT',
  TRANSFER_IN = 'TRANSFER_IN',
  TRANSFER_OUT = 'TRANSFER_OUT',
  ADJUSTMENT = 'ADJUSTMENT',
  RETURN_IN = 'RETURN_IN',
  WASTE = 'WASTE',
}

/** Promotion type */
export enum PromotionType {
  PERCENTAGE_DISCOUNT = 'PERCENTAGE_DISCOUNT',
  FIXED_DISCOUNT = 'FIXED_DISCOUNT',
  FREE_SHIPPING = 'FREE_SHIPPING',
  GIFT = 'GIFT',
  QUANTITY_TIER = 'QUANTITY_TIER',
}

/** Production order status */
export enum ProductionStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

/** Shipping provider */
export enum ShippingProvider {
  VIETTEL_POST = 'VIETTEL_POST',
  GHN = 'GHN',
  GHTK = 'GHTK',
  SPX = 'SPX',
  MANUAL = 'MANUAL',
}

/** Shipping status */
export enum ShipmentStatus {
  PENDING = 'PENDING',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  RETURNED = 'RETURNED',
  FAILED = 'FAILED',
}

/** Supported currencies */
export enum CurrencyCode {
  VND = 'VND',
  USD = 'USD',
}

/** Cash flow transaction type (Receipt vs Payment) */
export enum CashTransactionType {
  INFLOW = 'INFLOW', // Thu
  OUTFLOW = 'OUTFLOW', // Chi
}

/** Detailed cash flow classification category */
export enum CashTransactionCategory {
  SALE_REVENUE = 'SALE_REVENUE', // Thu bán hàng trực tiếp
  DEBT_RECOVERY = 'DEBT_RECOVERY', // Thu hồi công nợ đại lý/khách hàng
  MATERIAL_PURCHASE = 'MATERIAL_PURCHASE', // Chi mua dầu gốc, hóa chất phụ gia
  PACKAGING_PURCHASE = 'PACKAGING_PURCHASE', // Chi mua vỏ chai, nhãn mác, thùng hộp
  SHIPPING_COST = 'SHIPPING_COST', // Chi thanh toán phí vận chuyển hãng
  SALARY = 'SALARY', // Chi trả lương nhân viên
  RENT = 'RENT', // Chi phí thuê kho bãi, văn phòng
  MARKETING = 'MARKETING', // Chi phí quảng cáo TikTok/Facebook
  REFUND = 'REFUND', // Chi hoàn tiền khách hàng
  TAX_PAYMENT = 'TAX_PAYMENT', // Chi nộp thuế nhà nước (VAT, Thuế nhập khẩu...)
  INVENTORY_DEPRECIATION = 'INVENTORY_DEPRECIATION', // Chi phí khấu hao/hủy hàng tồn kho
  OTHER_INFLOW = 'OTHER_INFLOW', // Các khoản thu khác
  OTHER_OUTFLOW = 'OTHER_OUTFLOW', // Các khoản chi khác
}

/** Credit/trustworthiness rating for customers/dealers */
export enum CreditRating {
  EXCELLENT = 'EXCELLENT', // Rất uy tín (Hạng S)
  GOOD = 'GOOD', // Uy tín tốt (Hạng A)
  FAIR = 'FAIR', // Trung bình (Hạng B)
  RISKY = 'RISKY', // Rủi ro cao (Hạng C)
  BLOCKED = 'BLOCKED', // Bị khóa/không cho nợ (Hạng D)
}

/** Repayment capacity evaluation */
export enum RepaymentCapacity {
  HIGH = 'HIGH', // Khả năng hoàn trả cao
  MEDIUM = 'MEDIUM', // Khả năng hoàn trả trung bình
  LOW = 'LOW', // Khả năng hoàn trả thấp
}

/** Types of debt records (Receivable vs Payable) */
export enum DebtType {
  RECEIVABLE = 'RECEIVABLE', // Công nợ phải thu (từ Khách hàng)
  PAYABLE = 'PAYABLE', // Công nợ phải trả (cho Nhà cung cấp)
}

/** Status of debt approvals and lifecycle */
export enum DebtStatus {
  PENDING_APPROVAL = 'PENDING_APPROVAL', // Đang chờ duyệt công nợ
  APPROVED = 'APPROVED', // Đã duyệt đề xuất công nợ
  REJECTED = 'REJECTED', // Từ chối cho công nợ
  ACTIVE = 'ACTIVE', // Đang nợ (Đã giao hàng, chưa trả)
  PAID = 'PAID', // Đã thanh toán xong khoản nợ này
  OVERDUE = 'OVERDUE', // Quá hạn thanh toán
  BAD_DEBT = 'BAD_DEBT', // Nợ xấu khó đòi
}
