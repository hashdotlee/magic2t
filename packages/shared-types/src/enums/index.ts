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
