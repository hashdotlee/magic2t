// ============================================================
// Magic2T — Shared Entity Interfaces
// These interfaces define the shape of data across FE & BE
// ============================================================

import type {
  UserRole,
  CustomerType,
  LeadSource,
  EngineType,
  ProductApplication,
  OrderStatus,
  OrderChannel,
  PaymentMethod,
  PaymentStatus,
  StockMovementType,
  PromotionType,
  ProductionStatus,
  ShippingProvider,
  ShipmentStatus,
  CurrencyCode,
  ProductType,
  CashTransactionType,
  CashTransactionCategory,
  CreditRating,
  RepaymentCapacity,
  DebtType,
  DebtStatus,
} from '../enums';

// ---- Base ----

export interface IBaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Auth & Users ----

export interface IUser extends IBaseEntity {
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string;
  phone?: string;
  referralCode?: string;
}

// ---- Customers ----

export interface IShippingAddress {
  id: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  ward?: string;
  district: string;
  province: string;
  isDefault: boolean;
}

export interface ICustomer extends IBaseEntity {
  fullName: string;
  identityNumber?: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  residentialAddress: string;
  customerType: CustomerType;
  leadSource?: LeadSource;
  leadSourceRef?: string;
  referredById?: string;
  referredBy?: IUser;
  shippingAddresses: IShippingAddress[];
  totalDebt: number;
  creditLimit: number;
  creditTermDays: number;
  creditRating: CreditRating;
  repaymentCapacity: RepaymentCapacity;
  isCreditEligible: boolean;
  currency: CurrencyCode;
}

// ---- Products ----

export interface IProductCategory extends IBaseEntity {
  name: string;
  slug: string;
  engineType: EngineType;
  application?: ProductApplication;
  parentId?: string;
  children?: IProductCategory[];
}

export interface IProductVariant extends IBaseEntity {
  productId: string;
  sku: string;
  barcode?: string;
  volume: number;
  volumeUnit: string;
  price: number;
  costPrice: number;
  taxRate: number;
  currency: CurrencyCode;
  isActive: boolean;
}

export interface IProduct extends IBaseEntity {
  name: string;
  slug: string;
  description?: string;
  productType: ProductType;
  categoryId: string;
  category?: IProductCategory;
  brand: string;
  engineType: EngineType;
  composition?: string;
  usageInstructions?: string;
  mixingRatio?: string;
  shelfLifeMonths?: number;
  imageUrls: string[];
  videoUrl?: string;
  variants: IProductVariant[];
  isActive: boolean;
}

// ---- Pricing ----

export interface IQuantityTier {
  minQuantity: number;
  maxQuantity?: number;
  pricePerUnit: number;
  currency: CurrencyCode;
}

export interface IPriceList extends IBaseEntity {
  productVariantId: string;
  customerType: CustomerType;
  basePrice: number;
  currency: CurrencyCode;
  quantityTiers: IQuantityTier[];
}

// ---- Orders ----

export interface IOrderItem {
  id: string;
  productVariantId: string;
  productVariant?: IProductVariant;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  totalPrice: number;
  scannedAt?: string;
  scanVerified: boolean;
}

export interface IOrder extends IBaseEntity {
  orderNumber: string;
  customerId: string;
  customer?: ICustomer;
  channel: OrderChannel;
  status: OrderStatus;
  items: IOrderItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingFee: number;
  totalAmount: number;
  currency: CurrencyCode;
  promotionId?: string;
  discountCode?: string;
  shippingAddressId: string;
  notes?: string;
  createdById: string;
  approvedById?: string;
  approvedAt?: string;
}

// ---- Payments ----

export interface IPayment extends IBaseEntity {
  orderId: string;
  amount: number;
  currency: CurrencyCode;
  method: PaymentMethod;
  status: PaymentStatus;
  proofImageUrl?: string;
  bankTransactionRef?: string;
  verifiedById?: string;
  verifiedAt?: string;
  notes?: string;
}

// ---- Inventory ----

export interface IWarehouse extends IBaseEntity {
  name: string;
  address: string;
  isActive: boolean;
}

export interface IStockItem extends IBaseEntity {
  warehouseId: string;
  productVariantId: string;
  quantity: number;
  minQuantity: number;
  batchId?: string;
}

export interface IStockMovement extends IBaseEntity {
  warehouseId: string;
  productVariantId: string;
  type: StockMovementType;
  quantity: number;
  referenceId?: string;
  referenceType?: string;
  batchId?: string;
  notes?: string;
  createdById: string;
}

// ---- Recipes & Production ----

export interface IRecipeItem {
  id: string;
  materialVariantId: string;
  materialVariant?: IProductVariant;
  quantity: number;
  unit: string;
}

export interface IRecipe extends IBaseEntity {
  name: string;
  outputProductVariantId: string;
  outputProductVariant?: IProductVariant;
  outputQuantity: number;
  items: IRecipeItem[];
  notes?: string;
  isActive: boolean;
}

export interface IProductionBatch extends IBaseEntity {
  batchNumber: string;
  recipeId: string;
  recipe?: IRecipe;
  status: ProductionStatus;
  plannedQuantity: number;
  actualQuantity: number;
  wasteQuantity: number;
  warehouseId: string;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
  createdById: string;
}

// ---- Shipping ----

export interface IShipment extends IBaseEntity {
  orderId: string;
  provider: ShippingProvider;
  trackingNumber: string;
  status: ShipmentStatus;
  estimatedDelivery?: string;
  deliveredAt?: string;
  shippingFee: number;
  currency: CurrencyCode;
}

// ---- Promotions ----

export interface IPromotionRule {
  id: string;
  minQuantity?: number;
  maxQuantity?: number;
  channel?: OrderChannel;
  customerType?: CustomerType;
}

export interface IPromotion extends IBaseEntity {
  name: string;
  code?: string;
  type: PromotionType;
  value: number;
  giftDescription?: string;
  rules: IPromotionRule[];
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// ---- Dashboard ----

export interface IDashboardSummary {
  totalRevenue: number;
  totalDebt: number;
  totalOrders: number;
  pendingOrders: number;
  lowStockAlerts: number;
  currency: CurrencyCode;
}

// ---- Accounting & Cash Flow ----

export interface IBankAccount extends IBaseEntity {
  accountName: string;
  bankName: string;
  accountNumber?: string;
  balance: number;
  currency: CurrencyCode;
  isActive: boolean;
}

export interface ICashTransaction extends IBaseEntity {
  type: CashTransactionType;
  category: CashTransactionCategory;
  amount: number;
  currency: CurrencyCode;
  transactionDate: string;
  referenceId?: string;
  referenceType?: string;
  bankAccountId?: string;
  bankAccount?: IBankAccount;
  paymentMethod: PaymentMethod;
  proofImageUrl?: string;
  description: string;
  createdById: string;
}

export interface IDebtRecord extends IBaseEntity {
  customerId: string;
  customer?: ICustomer;
  orderId?: string;
  amount: number;
  debtType: DebtType;
  dueDate: string;
  status: DebtStatus;
  reason: string;
  repaymentEvaluation?: string;
  withinBudget: boolean;
  approvedById?: string;
  approvedBy?: IUser;
  approvedAt?: string;
  notes?: string;
}

export interface IInventoryDepreciation extends IBaseEntity {
  productVariantId: string;
  productVariant?: IProductVariant;
  warehouseId: string;
  warehouse?: IWarehouse;
  quantity: number;
  originalCost: number;
  depreciatedValue: number;
  reason: string;
  reportedById: string;
  reportedBy?: IUser;
  approvedById?: string;
  approvedBy?: IUser;
  approvedAt?: string;
  notes?: string;
}

export interface ITaxRule extends IBaseEntity {
  name: string;
  description?: string;
  productType?: ProductType;
  engineType?: EngineType;
  formulaExpr: string; // E.g., "basePrice * 0.08" or "volume * 2000"
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
}

export interface IAuditLog extends IBaseEntity {
  userId?: string;
  user?: IUser;
  action: string; // E.g., "PRODUCT_CREATED", "RECIPE_UPDATED", "STOCK_ADJUSTED"
  entityName: string; // E.g., "Product", "Recipe", "StockItem"
  entityId: string;
  oldValues?: string; // JSON serialized string
  newValues?: string; // JSON serialized string
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}
