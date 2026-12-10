
export type PaymentMethod = "cash" | "card" | "bank" | "credit";

export interface POSProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  unit: string;
  color: string;
}

export interface CartItem extends POSProduct {
  quantity: number;
}

export interface POSCustomer {
  id: string;
  name: string;
  phone: string;
  due: number;
}

