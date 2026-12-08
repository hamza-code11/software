
export type InventoryStatus = "In Stock" | "Low Stock" | "Out of Stock";

export type InventoryFilter = "all" | "low" | "out";

export type InventoryTab = "stock" | "movements";

export type StockMovementType =
  | "Purchase"
  | "Sale"
  | "Adjustment"
  | "Return"
  | "Damage";

export interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  branch: string;
  stock: number;
  minStock: number;
  purchasePrice: number;
  status: InventoryStatus;
}

export interface StockMovement {
  id: string;
  date: string;
  productName: string;
  sku: string;
  type: StockMovementType;
  quantityIn: number;
  quantityOut: number;
  balance: number;
  reference: string;
  note: string;
  branch: string;
}

