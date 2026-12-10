
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  SlidersHorizontal,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";

import {
  mockInventory,
  mockStockMovements,
  inventoryCategories,
} from "../mock/mock-inventory";

import type {
  InventoryFilter,
  InventoryTab,
  StockMovementType,
} from "../types/inventory.types";

import styles from "./inventory-page.module.css";

const PAGE_SIZE = 8;

const movementTypes: StockMovementType[] = [
  "Purchase",
  "Sale",
  "Adjustment",
  "Return",
  "Damage",
];

export function InventoryPage() {
  const [activeTab, setActiveTab] = useState<InventoryTab>("stock");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [stockFilter, setStockFilter] = useState<InventoryFilter>("all");
  const [movementFilter, setMovementFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const totalStockUnits = mockInventory.reduce(
    (total, product) => total + product.stock,
    0,
  );

  const totalStockValue = mockInventory.reduce(
    (total, product) =>
      total + product.stock * product.purchasePrice,
    0,
  );

  const lowStockCount = mockInventory.filter(
    (product) =>
      product.stock > 0 && product.stock <= product.minStock,
  ).length;

  const outOfStockCount = mockInventory.filter(
    (product) => product.stock <= 0,
  ).length;

  const filteredInventory = useMemo(() => {
    const query = search.trim().toLowerCase();

    return mockInventory.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);

      const matchesCategory =
        category === "All Categories" || product.category === category;

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "low" &&
          product.stock > 0 &&
          product.stock <= product.minStock) ||
        (stockFilter === "out" && product.stock <= 0);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [search, category, stockFilter]);

  const filteredMovements = useMemo(() => {
    const query = search.trim().toLowerCase();

    return mockStockMovements.filter((movement) => {
      const matchesSearch =
        !query ||
        movement.productName.toLowerCase().includes(query) ||
        movement.sku.toLowerCase().includes(query) ||
        movement.reference.toLowerCase().includes(query);

      const matchesType =
        movementFilter === "all" || movement.type === movementFilter;

      return matchesSearch && matchesType;
    });
  }, [search, movementFilter]);

  const currentItems =
    activeTab === "stock" ? filteredInventory : filteredMovements;

  const totalPages = Math.ceil(currentItems.length / PAGE_SIZE);

  const paginatedItems = currentItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function resetPage() {
    setCurrentPage(1);
  }

  function getStockStatus(stock: number, minimum: number) {
    if (stock <= 0) return "Out of Stock";
    if (stock <= minimum) return "Low Stock";
    return "In Stock";
  }

  function clearFilters() {
    setSearch("");
    setCategory("All Categories");
    setStockFilter("all");
    setMovementFilter("all");
    setCurrentPage(1);
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.pageTitle}>Inventory</h1>
            <Badge className={styles.pageBadge}>Stock Management</Badge>
          </div>
          <p className={styles.pageDescription}>
            Monitor stock levels, track inventory value and review stock movements.
          </p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Boxes size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Total Stock Units</span>
            <strong>{totalStockUnits.toLocaleString()}</strong>
            <small>Units currently on hand</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.successIcon}`}>
            <Package size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Stock Value</span>
            <strong className={styles.valueText}>
              {formatCurrency(totalStockValue)}
            </strong>
            <small>Based on purchase cost</small>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.warningIcon}`}>
            <AlertTriangle size={19} />
          </div>
          <div className={styles.statContent}>
            <span>Low Stock Items</span>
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
            <small>Items needing replenishment</small>
          </div>
        </article>
      </section>

      <section className={styles.inventoryPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Inventory Overview</h2>
            <p>Review current stock and stock movement history.</p>
          </div>

          <div className={styles.branchLabel}>
            <span className={styles.branchDot} />
            Main Branch
          </div>
        </div>

        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tabButton} ${
              activeTab === "stock" ? styles.activeTab : ""
            }`}
            onClick={() => {
              setActiveTab("stock");
              resetPage();
            }}
          >
            <Boxes size={15} />
            Stock Levels
            <span>{mockInventory.length}</span>
          </button>

          <button
            type="button"
            className={`${styles.tabButton} ${
              activeTab === "movements" ? styles.activeTab : ""
            }`}
            onClick={() => {
              setActiveTab("movements");
              resetPage();
            }}
          >
            <History size={15} />
            Stock Movements
            <span>{mockStockMovements.length}</span>
          </button>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder={
                activeTab === "stock"
                  ? "Search product or SKU..."
                  : "Search product, SKU or reference..."
              }
              className={styles.searchInput}
            />
          </div>

          {activeTab === "stock" ? (
            <>
              <div className={styles.selectWrapper}>
                <SlidersHorizontal size={15} />
                <select
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value);
                    resetPage();
                  }}
                  className={styles.filterSelect}
                  aria-label="Filter by category"
                >
                  {inventoryCategories.map((item) => (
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
                    setStockFilter(event.target.value as InventoryFilter);
                    resetPage();
                  }}
                  className={styles.filterSelect}
                  aria-label="Filter by stock status"
                >
                  <option value="all">All Stock</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </div>
            </>
          ) : (
            <div className={styles.selectWrapper}>
              <History size={15} />
              <select
                value={movementFilter}
                onChange={(event) => {
                  setMovementFilter(event.target.value);
                  resetPage();
                }}
                className={styles.filterSelect}
                aria-label="Filter by movement type"
              >
                <option value="all">All Movements</option>
                {movementTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {activeTab === "stock" ? (
          <div className={styles.tableContainer}>
            <table className={styles.inventoryTable}>
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>SKU</th>
                  <th>CATEGORY</th>
                  <th>BRANCH</th>
                  <th>ON HAND</th>
                  <th>MIN. STOCK</th>
                  <th>STOCK VALUE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {paginatedItems.map((item) => {
                  if (!("purchasePrice" in item)) return null;

                  const status = getStockStatus(item.stock, item.minStock);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={styles.productCell}>
                          <div className={styles.productImage}>
                            <Package size={18} />
                          </div>
                          <div className={styles.productDetails}>
                            <strong>{item.name}</strong>
                            <span>{item.unit}</span>
                          </div>
                        </div>
                      </td>
                      <td className={styles.codeText}>{item.sku}</td>
                      <td>
                        <span className={styles.categoryText}>
                          {item.category}
                        </span>
                      </td>
                      <td>{item.branch}</td>
                      <td>
                        <strong className={styles.stockNumber}>
                          {item.stock}
                        </strong>
                        <span className={styles.unitText}> {item.unit}</span>
                      </td>
                      <td>{item.minStock}</td>
                      <td className={styles.moneyCell}>
                        {formatCurrency(item.stock * item.purchasePrice)}
                      </td>
                      <td>
                        <Badge
                          className={
                            status === "Out of Stock"
                              ? styles.outStockBadge
                              : status === "Low Stock"
                                ? styles.lowStockBadge
                                : styles.inStockBadge
                          }
                        >
                          {status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.inventoryTable}>
              <thead>
                <tr>
                  <th>DATE & TIME</th>
                  <th>PRODUCT</th>
                  <th>TYPE</th>
                  <th>QUANTITY IN</th>
                  <th>QUANTITY OUT</th>
                  <th>BALANCE</th>
                  <th>REFERENCE</th>
                  <th>NOTE</th>
                </tr>
              </thead>

              <tbody>
                {paginatedItems.map((item) => {
                  if (!("quantityIn" in item)) return null;

                  return (
                    <tr key={item.id}>
                      <td className={styles.dateCell}>{item.date}</td>
                      <td>
                        <div className={styles.movementProduct}>
                          <strong>{item.productName}</strong>
                          <span>{item.sku}</span>
                        </div>
                      </td>
                      <td>
                        <Badge
                          className={
                            item.type === "Purchase" || item.type === "Return"
                              ? styles.inStockBadge
                              : item.type === "Damage"
                                ? styles.outStockBadge
                                : item.type === "Adjustment"
                                  ? styles.adjustmentBadge
                                  : styles.saleBadge
                          }
                        >
                          {item.type}
                        </Badge>
                      </td>
                      <td className={styles.quantityIn}>
                        {item.quantityIn > 0 ? (
                          <span>
                            <ArrowDownToLine size={13} />
                            +{item.quantityIn}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={styles.quantityOut}>
                        {item.quantityOut > 0 ? (
                          <span>
                            <ArrowUpFromLine size={13} />
                            -{item.quantityOut}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <strong className={styles.stockNumber}>
                          {item.balance}
                        </strong>
                      </td>
                      <td className={styles.referenceText}>
                        {item.reference}
                      </td>
                      <td className={styles.noteCell}>{item.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {currentItems.length === 0 && (
          <div className={styles.emptyState}>
            <ClipboardList size={30} />
            <h3>No records found</h3>
            <p>Try changing your search or filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        )}

        {currentItems.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalItems={currentItems.length}
            pageSize={PAGE_SIZE}
            onPageChange={(page) =>
              setCurrentPage(Math.min(Math.max(page, 1), totalPages))
            }
          />
        )}

        <footer className={styles.tableFooter}>
          <span>
            Showing <strong>{paginatedItems.length}</strong> of{" "}
            <strong>{currentItems.length}</strong> records
          </span>
          <span className={styles.footerNote}>
            <RefreshCw size={13} />
            Mock inventory data
          </span>
        </footer>
      </section>
    </main>
  );
}

