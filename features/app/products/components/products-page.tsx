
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
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";

import { mockProducts, productCategories } from "../mock/mock-products";
import type {
  Product,
  StockFilter,
  StatusFilter,
} from "../types/product.types";

import styles from "./products-page.module.css";

const PAGE_SIZE = 8;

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
  const [currentPage, setCurrentPage] = useState(1);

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

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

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

  function resetPagination() {
    setCurrentPage(1);
  }

  function clearFilters() {
    setSearch("");
    setCategory("All Categories");
    setStockFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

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
              <span className={styles.addButtonIcon}>
                <Plus size={16} />
              </span>
              <span>Add Product</span>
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
              onChange={(event) => {
                setSearch(event.target.value);
                resetPagination();
              }}
              placeholder="Search product, SKU, barcode or brand..."
              className={styles.searchInput}
            />
          </div>

          <div className={styles.selectWrapper}>
            <SlidersHorizontal size={15} />
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                resetPagination();
              }}
              aria-label="Filter by category"
              className={styles.filterSelect}
            >
              {productCategories.map((item) => (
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
              onChange={(event) => {
                setStockFilter(event.target.value as StockFilter);
                resetPagination();
              }}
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
              onChange={(event) => {
                setStatusFilter(event.target.value as StatusFilter);
                resetPagination();
              }}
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
              {paginatedProducts.map((product) => {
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
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {filteredProducts.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalItems={filteredProducts.length}
            pageSize={PAGE_SIZE}
            onPageChange={(page) => setCurrentPage(
              Math.min(Math.max(page, 1), totalPages),
            )}
          />
        )}

        <footer className={styles.tableFooter}>
          <span>
            Showing <strong>{paginatedProducts.length}</strong> of{" "}
            <strong>{filteredProducts.length}</strong> filtered products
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
