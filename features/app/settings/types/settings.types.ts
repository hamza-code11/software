
export type BusinessType =
  | "Grocery"
  | "Bakery"
  | "Hardware"
  | "Cosmetics"
  | "Garments"
  | "General Retail";

export type CurrencyCode = "PKR" | "USD" | "AED";

export type PaymentMethod =
  | "Cash"
  | "Card"
  | "Bank Transfer"
  | "JazzCash"
  | "EasyPaisa";

export interface BusinessSettings {
  businessName: string;
  businessType: BusinessType;
  phone: string;
  email: string;
  address: string;
  currency: CurrencyCode;
  taxRate: number;
  defaultDiscount: number;
  branches: {
    id: string;
    name: string;
    address: string;
    phone: string;
    isPrimary: boolean;
  }[];
  paymentMethods: PaymentMethod[];
  invoicePrefix: string;
  invoiceFooter: string;
  showLogoOnInvoice: boolean;
  showCustomerDetails: boolean;
  autoPrintReceipt: boolean;
  paperSize: "58mm" | "80mm" | "A4";
  printerName: string;
  allowNegativeStock: boolean;
  enableExpiryTracking: boolean;
  enableBatchTracking: boolean;
  enableProductVariants: boolean;
  userName: string;
  userEmail: string;
  userPhone: string;
}
