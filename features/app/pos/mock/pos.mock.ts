
import type { POSCustomer, POSProduct } from "../types/pos.types";

export const mockProducts: POSProduct[] = [
  { id: "1", name: "Milk Pack 1L", sku: "MLK-001", category: "Dairy", price: 280, stock: 45, unit: "Pack", color: "#EAF2FF" },
  { id: "2", name: "Brown Bread", sku: "BRD-001", category: "Bakery", price: 180, stock: 24, unit: "Piece", color: "#FFF0DC" },
  { id: "3", name: "Cooking Oil 1L", sku: "OIL-001", category: "Grocery", price: 550, stock: 18, unit: "Bottle", color: "#FFF5D9" },
  { id: "4", name: "Sugar 1KG", sku: "SGR-001", category: "Grocery", price: 170, stock: 60, unit: "Pack", color: "#F1ECFF" },
  { id: "5", name: "Eggs (Dozen)", sku: "EGG-001", category: "Dairy", price: 360, stock: 15, unit: "Dozen", color: "#FFF0E9" },
  { id: "6", name: "Tea 190g", sku: "TEA-001", category: "Beverages", price: 490, stock: 32, unit: "Pack", color: "#E8F5EA" },
  { id: "7", name: "Mineral Water", sku: "WTR-001", category: "Beverages", price: 100, stock: 50, unit: "Bottle", color: "#E5F5FA" },
  { id: "8", name: "Butter 200g", sku: "BTR-001", category: "Dairy", price: 420, stock: 12, unit: "Pack", color: "#FFF5D9" },
  { id: "9", name: "Chocolate Biscuits", sku: "BSC-001", category: "Snacks", price: 120, stock: 38, unit: "Pack", color: "#F8EAE5" },
  { id: "10", name: "Rice 1KG", sku: "RIC-001", category: "Grocery", price: 320, stock: 27, unit: "Pack", color: "#EEF0E8" },
  { id: "11", name: "Orange Juice", sku: "JUC-001", category: "Beverages", price: 250, stock: 20, unit: "Pack", color: "#FFF0DC" },
  { id: "12", name: "Potato Chips", sku: "CHP-001", category: "Snacks", price: 80, stock: 42, unit: "Pack", color: "#F8EAE5" },
];

export const mockCustomers: POSCustomer[] = [
  { id: "1", name: "Walk-in Customer", phone: "", due: 0 },
  { id: "2", name: "Ahmed Khan", phone: "03001234567", due: 2500 },
  { id: "3", name: "Ali Raza", phone: "03111234567", due: 1200 },
  { id: "4", name: "Usman Traders", phone: "03221234567", due: 0 },
];

export const productCategories = [
  "All",
  "Grocery",
  "Dairy",
  "Bakery",
  "Beverages",
  "Snacks",
];

