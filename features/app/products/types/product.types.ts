
export type ProductStatus = "Active" | "Inactive";

export type Product = {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  status: ProductStatus;
  trackStock: boolean;
};

export type StockFilter = "all" | "low" | "out";
export type StatusFilter = "all" | "Active" | "Inactive";
