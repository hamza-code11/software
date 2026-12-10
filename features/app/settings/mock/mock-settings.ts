
import type { BusinessSettings } from "../types/settings.types";

export const mockSettings: BusinessSettings = {
  businessName: "RetailOS General Store",
  businessType: "Grocery",
  phone: "03001234567",
  email: "info@retailos.com",
  address: "Shop 12, Main Market, Karachi, Pakistan",
  currency: "PKR",
  taxRate: 5,
  defaultDiscount: 0,

  branches: [
    {
      id: "BR-001",
      name: "Main Branch",
      address: "Main Market, Karachi",
      phone: "03001234567",
      isPrimary: true,
    },
    {
      id: "BR-002",
      name: "North Branch",
      address: "North Nazimabad, Karachi",
      phone: "03007654321",
      isPrimary: false,
    },
  ],

  paymentMethods: ["Cash", "Card", "Bank Transfer", "JazzCash", "EasyPaisa"],

  invoicePrefix: "INV",
  invoiceFooter: "Thank you for shopping with us!",
  showLogoOnInvoice: true,
  showCustomerDetails: true,
  autoPrintReceipt: false,
  paperSize: "80mm",
  printerName: "Default POS Printer",

  allowNegativeStock: false,
  enableExpiryTracking: true,
  enableBatchTracking: false,
  enableProductVariants: false,

  userName: "Hamza Shaikh",
  userEmail: "hamza@retailos.com",
  userPhone: "03001234567",
};

