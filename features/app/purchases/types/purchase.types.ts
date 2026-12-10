export type PaymentStatus = "Paid" | "Partial" | "Unpaid";

export type PurchaseStatus = "Received" | "Pending" | "Returned";

export interface PurchaseItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unit: string;
  unitCost: number;
  discount: number;
  tax: number;
}

export interface Purchase {
  id: string;
  invoiceNumber: string;
  supplierInvoice: string;
  date: string;
  supplier: string;
  supplierPhone: string;
  items: PurchaseItem[];
  subtotal: number;
  discount: number;
  tax: number;
  additionalCosts: number;
  total: number;
  paid: number;
  due: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: PurchaseStatus;
  notes?: string;
}

export interface ProductOption {
  id: string;
  name: string;
  sku: string;
  purchasePrice: number;
  unit: string;
}

export interface SupplierOption {
  id: string;
  name: string;
  phone: string;
}

export interface PurchaseFormItem {
  id: string;
  productId: string;
  quantity: string;
  unitCost: string;
  discount: string;
  tax: string;
}

export interface PurchaseSummary {
  totalPurchases: number;
  paidAmount: number;
  outstandingAmount: number;
  totalReturns: number;
}