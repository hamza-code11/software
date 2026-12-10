
export type PaymentStatus =
  | "successful"
  | "pending"
  | "failed"
  | "refunded";

export type PaymentMethod =
  | "Bank Transfer"
  | "JazzCash"
  | "EasyPaisa"
  | "Card";

export type Payment = {
  id: string;
  transactionId: string;
  businessName: string;
  businessId: string;
  plan: string;
  subscriptionId: string;
  amount: number;
  currency: "PKR";
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string;
  description: string;
  referenceNumber: string;
};

export type PaymentDateFilter = {
  from: string;
  to: string;
};

