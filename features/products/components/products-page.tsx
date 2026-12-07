
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Package,
  Pencil,
  Eye,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  XCircle,
  SlidersHorizontal,
  Barcode,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils/format-currency";

import styles from "./products-page.module.css";

type ProductStatus = "Active" | "Inactive";

type Product = {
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

const mockProducts: Product[] = [
  {
    id: "1",
    name: "Milk Pack 1L",
    sku: "MLK-001",
    barcode: "8964001234561",
    category: "Dairy",
    brand: "Olper's",
    unit: "Piece",
    purchasePrice: 245,
    sellingPrice: 280,
    stock: 45,
    minStock: 15,
    status: "Active",
    trackStock: true,
  },
  {
    id: "2",
    name: "Brown Bread",
    sku: "BRD-001",
    barcode: "8964001234562",
    category: "Bakery",
    brand: "Dawn",
    unit: "Piece",
    purchasePrice: 145,
    sellingPrice: 180,
    stock: 24,
    minStock: 10,
    status: "Active",
    trackStock: true,
  },
  {
    id: "3",
    name: "Cooking Oil 1L",
    sku: "OIL-001",
    barcode: "8964001234563",
    category: "Grocery",
    brand: "Dalda",
    unit: "Bottle",
    purchasePrice: 490,
    sellingPrice: 550,
    stock: 8,
    minStock: 15,
    status: "Active",
    trackStock: true,
  },
  {
    id: "4",
    name: "Sugar 1KG",
    sku: "SGR-001",
    barcode: "8964001234564",
    category: "Grocery",
    brand: "Local",
    unit: "Packet",
    purchasePrice: 145,
    sellingPrice: 170,
    stock: 60,
    minStock: 20,
    status: "Active",
    trackStock: true,
  },
  {
    id: "5",
    name: "Eggs (Dozen)",
    sku: "EGG-001",
    barcode: "8964001234565",
    category: "Dairy",
    brand: "Farm Fresh",
    unit: "Dozen",
    purchasePrice: 320,
    sellingPrice: 360,
    stock: 15,
    minStock: 20,
    status: "Active",
    trackStock: true,
  },
  {
    id: "6",
    name: "Tea 190g",
    sku: "TEA-001",
    barcode: "8964001234566",
    category: "Grocery",
    brand: "Tapal",
    unit: "Pack",
    purchasePrice: 445,
    sellingPrice: 490,
    stock: 32,
    minStock: 12,
    status: "Active",
    trackStock: true,
  },
  {
    id: "7",
    name: "Mineral Water",
    sku: "WTR-001",
    barcode: "8964001234567",
    category: "Beverages",
    brand: "Aquafina",
    unit: "Bottle",
    purchasePrice: 75,
    sellingPrice: 100,
    stock: 50,
    minStock: 15,
    status: "Active",
    trackStock: true,
  },
  {
    id: "8",
    name: "Butter 200g",
    sku: "BTR-001",
    barcode: "8964001234568",
    category: "Dairy",
    brand: "Nurpur",
    unit: "Pack",
    purchasePrice: 370,
    sellingPrice: 420,
    stock: 12,
    minStock: 15,
    status: "Active",
    trackStock: true,
  },
  {
    id: "9",
    name: "Chocolate Biscuits",
    sku: "BSC-001",
    barcode: "8964001234569",
    category: "Snacks",
    brand: "LU",
    unit: "Pack",
    purchasePrice: 55,
    sellingPrice: 70,
    stock: 0,
    minStock: 10,
    status: "Active",
    trackStock: true,
  },
  {
    id: "10",
    name: "Rice 1KG",
    sku: "RIC-001",
    barcode: "8964001234570",
    category: "Grocery",
    brand: "Basmati",
    unit: "Packet",
    purchasePrice: 280,
    sellingPrice: 330,
    stock: 38,
    minStock: 10,
    status: "Active",
    trackStock: true,
  },
  {
    id: "11",
    name: "Orange Juice",
    sku: "JUC-001",
    barcode: "8964001234571",
    category: "Beverages",
    brand: "Nestle",
    unit: "Bottle",
    purchasePrice: 155,
    sellingPrice: 190,
    stock: 18,
    minStock: 10,
    status: "Inactive",
    trackStock: true,
  },
  {
    id: "12",
    name: "Potato Chips",
    sku: "CHP-001",
    barcode: "8964001234572",
    category: "Snacks",
    brand: "Lays",
    unit: "Pack",
    purchasePrice: 45,
    sellingPrice: 60,
    stock: 25,
    minStock: 10,
    status: "Active",
    trackStock: true,
  },
];

const categories = [
  "All Categories",
  "Grocery",
  "Dairy",
  "Bakery",
  "Beverages",
  "Snacks",
];

type StockFilter = "all" | "low" | "out";
type StatusFilter = "all" | "Active" | "Inactive";

function getStockState(product: Product) {
  if (!product.trackStock) return "Not tracked";
  if (product.stock <= 0) return "Out of stock";
  if (product.stock <= product.minStock) return "Low stock";
  return "In stock";
}

export function ProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return mockProducts.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.barcode.includes(query) ||
        product.brand.toLowerCase().includes(query);

      const matchesCategory =
        category === "All Categories" || product.category === category;

      const matchesStatus =
        statusFilter === "all" || product.status === statusFilter;

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" &&
          product.trackStock &&
          product.stock > 0 &&
          product.stock <= product.minStock) ||
        (stockFilter === "out" &&
          product.trackStock &&
          product.stock <= 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesStock
      );
    });
  }, [search, category, stockFilter, statusFilter]);

  const activeCount = mockProducts.filter(
    (product) => product.status === "Active",
  ).length;

  const lowStockCount = mockProducts.filter(
    (product) =>
      product.trackStock &&
      product.stock > 0 &&
      product.stock <= product.minStock,
  ).length;

  const outOfStockCount = mockProducts.filter(
    (product) => product.trackStock && product.stock <= 0,
  ).length;

  const trackedProducts = mockProducts.filter(
    (product) => product.trackStock,
  ).length;

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Products</h1>
            <Badge className={styles.pageBadge}>Product Catalogue</Badge>
          </div>
          <p className={styles.pageDescription}>
            Manage your products, pricing, units and stock information.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button asChild className={styles.addButton}>
            <Link href="/products/new">
              <Plus size={16} />
              Add Product
            </Link>
          </Button>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Total Products</span>
            <strong>{mockProducts.length}</strong>
            <small>Products in catalogue</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.successIcon}`}>
            <CheckCircle2 size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Active Products</span>
            <strong>{activeCount}</strong>
            <small>Available for sale</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.warningIcon}`}>
            <AlertTriangle size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Low Stock</span>
            <strong>{lowStockCount}</strong>
            <small>At or below minimum level</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.dangerIcon}`}>
            <XCircle size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Out of Stock</span>
            <strong>{outOfStockCount}</strong>
            <small>Products needing replenishment</small>
          </div>
        </article>
      </section>

      <section className={styles.cataloguePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Product Catalogue</h2>
            <p>Search and manage your shop products.</p>
          </div>
          <Badge variant="outline">{filteredProducts.length} results</Badge>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product, SKU, barcode or brand..."
              className={styles.searchInput}
            />
          </div>

          <div className={styles.selectWrapper}>
            <SlidersHorizontal size={15} />
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
              className={styles.filterSelect}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.selectWrapper}>
            <Boxes size={15} />
            <select
              value={stockFilter}
              onChange={(event) =>
                setStockFilter(event.target.value as StockFilter)
              }
              aria-label="Filter by stock"
              className={styles.filterSelect}
            >
              <option value="all">All Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

          <div className={styles.selectWrapper}>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              aria-label="Filter by status"
              className={styles.filterSelect}
            >
              <option value="all">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.productTable}>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>SKU / BARCODE</th>
                <th>CATEGORY</th>
                <th>UNIT</th>
                <th>PURCHASE PRICE</th>
                <th>SELLING PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th className={styles.actionHeading}>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const stockState = getStockState(product);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className={styles.productCell}>
                        <div className={styles.productImage}>
                          <Package size={19} />
                        </div>
                        <div className={styles.productDetails}>
                          <Link
                            href={`/products/${product.id}`}
                            className={styles.productName}
                          >
                            {product.name}
                          </Link>
                          <span>{product.brand}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className={styles.codeCell}>
                        <strong>{product.sku}</strong>
                        <span>
                          <Barcode size={12} />
                          {product.barcode}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className={styles.categoryText}>
                        {product.category}
                      </span>
                    </td>

                    <td>{product.unit}</td>

                    <td className={styles.moneyCell}>
                      {formatCurrency(product.purchasePrice)}
                    </td>

                    <td className={styles.sellingPrice}>
                      {formatCurrency(product.sellingPrice)}
                    </td>

                    <td>
                      <div className={styles.stockCell}>
                        <strong>
                          {product.trackStock ? product.stock : "—"}
                        </strong>
                        {product.trackStock && (
                          <Badge
                            className={
                              stockState === "Out of stock"
                                ? styles.outStockBadge
                                : stockState === "Low stock"
                                  ? styles.lowStockBadge
                                  : styles.inStockBadge
                            }
                          >
                            {stockState}
                          </Badge>
                        )}
                        {!product.trackStock && (
                          <Badge className={styles.notTrackedBadge}>
                            Not tracked
                          </Badge>
                        )}
                      </div>
                    </td>

                    <td>
                      <Badge
                        className={
                          product.status === "Active"
                            ? styles.activeBadge
                            : styles.inactiveBadge
                        }
                      >
                        {product.status}
                      </Badge>
                    </td>

                    <td>
                      <div className={styles.rowActions}>
                        <Link
                          href={`/products/${product.id}`}
                          className={styles.iconButton}
                          aria-label={`View ${product.name}`}
                          title="View product"
                        >
                          <Eye size={15} />
                        </Link>
                        <Link
                          href={`/products/${product.id}/edit`}
                          className={styles.iconButton}
                          aria-label={`Edit ${product.name}`}
                          title="Edit product"
                        >
                          <Pencil size={15} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className={styles.emptyState}>
              <Package size={30} />
              <h3>No products found</h3>
              <p>
                Try changing your search or filters to find products.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("All Categories");
                  setStockFilter("all");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        <footer className={styles.tableFooter}>
          <span>
            Showing <strong>{filteredProducts.length}</strong> of{" "}
            <strong>{mockProducts.length}</strong> products
          </span>
          <span className={styles.trackingNote}>
            <Boxes size={14} />
            {trackedProducts} products with stock tracking
          </span>
        </footer>
      </section>
    </main>
  );
}
