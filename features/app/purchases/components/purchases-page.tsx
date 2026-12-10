"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Plus,
  Search,
  Eye,
  RotateCcw,
  Download,
  X,
  Trash2,
  Package,
  ShoppingCart,
  Wallet,
  TrendingDown,
  CalendarDays,
  FileText,
  Truck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import {
  mockPurchases,
  productOptions,
  supplierOptions,
} from "../mock/mock-purchases";

import type {
  PaymentStatus,
  Purchase,
  PurchaseFormItem,
  PurchaseItem,
  PurchaseStatus,
} from "../types/purchase.types";

import styles from "./purchases.module.css";

const PAGE_SIZE = 8;

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const createEmptyItem = (): PurchaseFormItem => ({
  id: createId(),
  productId: "",
  quantity: "1",
  unitCost: "",
  discount: "0",
  tax: "0",
});

const formatShortDate = (value: string) =>
  formatDate(value, { hour: undefined, minute: undefined });

function getPaymentBadgeClass(status: PaymentStatus) {
  if (status === "Paid") return styles.paid;
  if (status === "Partial") return styles.partial;
  return styles.unpaid;
}

function getPurchaseBadgeClass(status: PurchaseStatus) {
  if (status === "Received") return styles.received;
  if (status === "Returned") return styles.returned;
  return styles.pending;
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof ShoppingCart;
  tone: "green" | "sage" | "amber" | "teal";
}) {
  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <span className={styles.summaryTitle}>{title}</span>
        <span className={`${styles.summaryIcon} ${styles[tone]}`}>
          <Icon size={19} />
        </span>
      </div>
      <div className={styles.summaryValue}>{value}</div>
      <p className={styles.summaryDescription}>{description}</p>
    </div>
  );
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={styles.modalOverlay} onMouseDown={onClose}>
      <section
        className={`${styles.modal} ${wide ? styles.modalWide : ""}`}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className={styles.modalHeader}>
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </section>
    </div>
  );
}

export function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>(mockPurchases);

  const [search, setSearch] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [activeModal, setActiveModal] = useState<
    "create" | "details" | "return" | null
  >(null);

  const [selectedPurchase, setSelectedPurchase] =
    useState<Purchase | null>(null);

  const [supplierId, setSupplierId] = useState("");
  const [supplierInvoice, setSupplierInvoice] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>("Paid");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [invoiceDiscount, setInvoiceDiscount] = useState("0");
  const [additionalCosts, setAdditionalCosts] = useState("0");
  const [notes, setNotes] = useState("");
  const [formItems, setFormItems] = useState<PurchaseFormItem[]>([
    createEmptyItem(),
  ]);
  const [formError, setFormError] = useState("");

  const filteredPurchases = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return purchases.filter((purchase) => {
      const matchesSearch =
        !normalizedSearch ||
        purchase.invoiceNumber.toLowerCase().includes(normalizedSearch) ||
        purchase.supplierInvoice.toLowerCase().includes(normalizedSearch) ||
        purchase.supplier.toLowerCase().includes(normalizedSearch);

      const matchesSupplier =
        supplierFilter === "all" ||
        purchase.supplier === supplierFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        purchase.paymentStatus === paymentFilter;

      const matchesStatus =
        statusFilter === "all" || purchase.status === statusFilter;

      const matchesFrom = !dateFrom || purchase.date >= dateFrom;
      const matchesTo = !dateTo || purchase.date <= dateTo;

      return (
        matchesSearch &&
        matchesSupplier &&
        matchesPayment &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [
    purchases,
    search,
    supplierFilter,
    paymentFilter,
    statusFilter,
    dateFrom,
    dateTo,
  ]);

  const summary = useMemo(() => {
    const validPurchases = purchases.filter(
      (purchase) => purchase.status !== "Returned",
    );

    return {
      totalPurchases: validPurchases.reduce(
        (sum, purchase) => sum + purchase.total,
        0,
      ),
      paidAmount: validPurchases.reduce(
        (sum, purchase) => sum + purchase.paid,
        0,
      ),
      outstandingAmount: validPurchases.reduce(
        (sum, purchase) => sum + purchase.due,
        0,
      ),
      totalReturns: purchases
        .filter((purchase) => purchase.status === "Returned")
        .reduce((sum, purchase) => sum + purchase.total, 0),
    };
  }, [purchases]);

  const formCalculation = useMemo(() => {
    const items = formItems.map((item) => {
      const quantity = Math.max(Number(item.quantity) || 0, 0);
      const unitCost = Math.max(Number(item.unitCost) || 0, 0);
      const discount = Math.max(Number(item.discount) || 0, 0);
      const tax = Math.max(Number(item.tax) || 0, 0);
      const gross = quantity * unitCost;
      const taxableAmount = Math.max(gross - discount, 0);
      const itemTotal = taxableAmount + (taxableAmount * tax) / 100;

      return {
        ...item,
        quantity,
        unitCost,
        discount,
        tax,
        gross,
        itemTotal,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.gross, 0);
    const itemDiscount = items.reduce(
      (sum, item) => sum + item.discount,
      0,
    );

    const itemTax = items.reduce(
      (sum, item) =>
        sum +
        (Math.max(item.gross - item.discount, 0) * item.tax) / 100,
      0,
    );

    const discount = Math.max(Number(invoiceDiscount) || 0, 0);
    const extraCosts = Math.max(Number(additionalCosts) || 0, 0);

    const total = Math.max(
      subtotal - itemDiscount - discount + itemTax + extraCosts,
      0,
    );

    return {
      items,
      subtotal,
      itemDiscount,
      itemTax,
      discount,
      extraCosts,
      total,
    };
  }, [formItems, invoiceDiscount, additionalCosts]);

  const calculatedPaid =
    paymentStatus === "Paid"
      ? formCalculation.total
      : paymentStatus === "Unpaid"
        ? 0
        : Math.max(Number(paidAmount) || 0, 0);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPurchases.length / PAGE_SIZE),
  );

  const paginatedPurchases = filteredPurchases.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const resetFilters = () => {
    setSearch("");
    setSupplierFilter("all");
    setPaymentFilter("all");
    setStatusFilter("all");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
  };

  const resetForm = () => {
    setSupplierId("");
    setSupplierInvoice("");
    setPurchaseDate(new Date().toISOString().slice(0, 10));
    setPaymentStatus("Paid");
    setPaymentMethod("Cash");
    setPaidAmount("");
    setInvoiceDiscount("0");
    setAdditionalCosts("0");
    setNotes("");
    setFormItems([createEmptyItem()]);
    setFormError("");
  };

  const openCreateModal = () => {
    resetForm();
    setActiveModal("create");
  };

  const updateFormItem = (
    id: string,
    field: keyof PurchaseFormItem,
    value: string,
  ) => {
    setFormItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;

        if (field === "productId") {
          const product = productOptions.find(
            (option) => option.id === value,
          );

          return {
            ...item,
            productId: value,
            unitCost: product ? String(product.purchasePrice) : "",
          };
        }

        return { ...item, [field]: value };
      }),
    );
  };

  const handleCreatePurchase = (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError("");

    const supplier = supplierOptions.find(
      (option) => option.id === supplierId,
    );

    if (!supplier) {
      setFormError("Please select a supplier.");
      return;
    }

    if (!purchaseDate) {
      setFormError("Please select a purchase date.");
      return;
    }

    if (formCalculation.items.some((item) => !item.productId)) {
      setFormError("Please select a product for every item row.");
      return;
    }

    if (
      formCalculation.items.some(
        (item) => item.quantity <= 0 || item.unitCost <= 0,
      )
    ) {
      setFormError(
        "Quantity and purchase cost must be greater than zero.",
      );
      return;
    }

    if (
      formCalculation.items.some(
        (item) => item.discount > item.gross,
      )
    ) {
      setFormError("Item discount cannot exceed the item amount.");
      return;
    }

    if (formCalculation.discount > formCalculation.subtotal - formCalculation.itemDiscount) {
      setFormError("Invoice discount cannot exceed the remaining subtotal.");
      return;
    }

    const paid = calculatedPaid;

    if (paid > formCalculation.total) {
      setFormError("Paid amount cannot be greater than the purchase total.");
      return;
    }

    if (
      paymentStatus === "Partial" &&
      (paid <= 0 || paid >= formCalculation.total)
    ) {
      setFormError(
        "For partial payment, enter an amount greater than zero and less than the total.",
      );
      return;
    }

    const items: PurchaseItem[] = formCalculation.items.map((item) => {
      const product = productOptions.find(
        (option) => option.id === item.productId,
      )!;

      return {
        id: createId(),
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unit: product.unit,
        unitCost: item.unitCost,
        discount: item.discount,
        tax: item.tax,
      };
    });

    const highestNumber = purchases.reduce((highest, purchase) => {
      const number = Number(purchase.invoiceNumber.split("-").at(-1));
      return Number.isFinite(number) ? Math.max(highest, number) : highest;
    }, 0);

    const nextNumber = String(highestNumber + 1).padStart(4, "0");
    const invoiceNumber = `PUR-${purchaseDate.slice(0, 4)}-${nextNumber}`;

    const newPurchase: Purchase = {
      id: invoiceNumber,
      invoiceNumber,
      supplierInvoice: supplierInvoice.trim() || "—",
      date: purchaseDate,
      supplier: supplier.name,
      supplierPhone: supplier.phone,
      items,
      subtotal: formCalculation.subtotal,
      discount:
        formCalculation.itemDiscount + formCalculation.discount,
      tax: formCalculation.itemTax,
      additionalCosts: formCalculation.extraCosts,
      total: formCalculation.total,
      paid,
      due: Math.max(formCalculation.total - paid, 0),
      paymentMethod,
      paymentStatus,
      status: "Pending",
      notes: notes.trim(),
    };

    setPurchases((current) => [newPurchase, ...current]);
    setCurrentPage(1);
    setActiveModal(null);
    resetForm();
  };

  const openDetails = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setActiveModal("details");
  };

  const openReturnPreview = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setActiveModal("return");
  };

  const markAsReceived = (purchase: Purchase) => {
    setPurchases((current) =>
      current.map((item) =>
        item.id === purchase.id
          ? { ...item, status: "Received" }
          : item,
      ),
    );

    setSelectedPurchase((current) =>
      current?.id === purchase.id
        ? { ...current, status: "Received" }
        : current,
    );
  };

  const exportCsv = () => {
    const headers = [
      "Purchase ID",
      "Supplier Invoice",
      "Date",
      "Supplier",
      "Total",
      "Paid",
      "Due",
      "Payment Status",
      "Purchase Status",
    ];

    const rows = filteredPurchases.map((purchase) => [
      purchase.invoiceNumber,
      purchase.supplierInvoice,
      purchase.date,
      purchase.supplier,
      purchase.total,
      purchase.paid,
      purchase.due,
      purchase.paymentStatus,
      purchase.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "retailos-purchases.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>Inventory / Purchases</div>
          <h1>Purchases</h1>
          <p>Manage supplier purchases, bills and outstanding payments.</p>
        </div>

        <div className={styles.headerActions}>
          <Button variant="outline" onClick={exportCsv}>
            <Download size={16} />
            Export CSV
          </Button>
          <Button onClick={openCreateModal}>
            <Plus size={17} />
            New Purchase
          </Button>
        </div>
      </div>

      <section className={styles.summaryGrid}>
        <SummaryCard
          title="Total Purchases"
          value={formatCurrency(summary.totalPurchases)}
          description="Excluding returned purchases"
          icon={ShoppingCart}
          tone="green"
        />
        <SummaryCard
          title="Paid Amount"
          value={formatCurrency(summary.paidAmount)}
          description="Payments recorded"
          icon={Wallet}
          tone="sage"
        />
        <SummaryCard
          title="Outstanding"
          value={formatCurrency(summary.outstandingAmount)}
          description="Amount payable to suppliers"
          icon={TrendingDown}
          tone="amber"
        />
        <SummaryCard
          title="Purchase Returns"
          value={formatCurrency(summary.totalReturns)}
          description="Value of returned purchases"
          icon={RotateCcw}
          tone="teal"
        />
      </section>

      <section className={styles.contentCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Purchase History</h2>
            <p>Review purchase invoices and supplier payment status.</p>
          </div>
          <span className={styles.recordCount}>
            {filteredPurchases.length} records
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search invoice or supplier..."
              aria-label="Search purchases"
            />
          </div>

          <select
            className={styles.filterSelect}
            value={supplierFilter}
            onChange={(event) => {
              setSupplierFilter(event.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by supplier"
          >
            <option value="all">All Suppliers</option>
            {supplierOptions.map((supplier) => (
              <option key={supplier.id} value={supplier.name}>
                {supplier.name}
              </option>
            ))}
          </select>

          <select
            className={styles.filterSelect}
            value={paymentFilter}
            onChange={(event) => {
              setPaymentFilter(event.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by payment status"
          >
            <option value="all">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Unpaid">Unpaid</option>
          </select>

          <select
            className={styles.filterSelect}
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by purchase status"
          >
            <option value="all">All Status</option>
            <option value="Received">Received</option>
            <option value="Pending">Pending</option>
            <option value="Returned">Returned</option>
          </select>

          <div className={styles.dateFilter}>
            <CalendarDays size={16} />
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="From date"
            />
          </div>

          <div className={styles.dateFilter}>
            <CalendarDays size={16} />
            <input
              type="date"
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="To date"
            />
          </div>

          <Button variant="ghost" onClick={resetFilters}>
            Reset
          </Button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Purchase ID</th>
                <th>Supplier</th>
                <th>Date</th>
                <th className={styles.alignRight}>Total Amount</th>
                <th className={styles.alignRight}>Paid</th>
                <th className={styles.alignRight}>Due</th>
                <th>Payment</th>
                <th>Status</th>
                <th className={styles.actionColumn}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPurchases.map((purchase) => (
                <tr key={purchase.id}>
                  <td>
                    <div className={styles.invoiceCell}>
                      <span className={styles.invoiceIcon}>
                        <FileText size={16} />
                      </span>
                      <div>
                        <strong>{purchase.invoiceNumber}</strong>
                        <small>{purchase.supplierInvoice}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className={styles.supplierCell}>
                      <strong>{purchase.supplier}</strong>
                      <small>{purchase.supplierPhone}</small>
                    </div>
                  </td>
                  <td className={styles.dateCell}>
                    {formatShortDate(purchase.date)}
                  </td>
                  <td className={styles.alignRight}>
                    <strong>{formatCurrency(purchase.total)}</strong>
                  </td>
                  <td className={styles.alignRight}>
                    <span className={styles.amountPaid}>
                      {formatCurrency(purchase.paid)}
                    </span>
                  </td>
                  <td className={styles.alignRight}>
                    <span
                      className={
                        purchase.due > 0
                          ? styles.amountDue
                          : styles.amountPaid
                      }
                    >
                      {formatCurrency(purchase.due)}
                    </span>
                  </td>
                  <td>
                    <Badge
                      className={`${styles.statusBadge} ${getPaymentBadgeClass(
                        purchase.paymentStatus,
                      )}`}
                    >
                      {purchase.paymentStatus}
                    </Badge>
                  </td>
                  <td>
                    <Badge
                      className={`${styles.statusBadge} ${getPurchaseBadgeClass(
                        purchase.status,
                      )}`}
                    >
                      {purchase.status}
                    </Badge>
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => openDetails(purchase)}
                        aria-label={`View ${purchase.invoiceNumber}`}
                        title="View details"
                      >
                        <Eye size={17} />
                      </button>
                      <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => openReturnPreview(purchase)}
                        aria-label={`Preview return for ${purchase.invoiceNumber}`}
                        title="Return preview"
                        disabled={purchase.status === "Returned"}
                      >
                        <RotateCcw size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedPurchases.length === 0 && (
                <tr>
                  <td colSpan={9}>
                    <div className={styles.emptyState}>
                      <span className={styles.emptyIcon}>
                        <Package size={24} />
                      </span>
                      <strong>No purchases found</strong>
                      <p>Try changing your search or filters.</p>
                      <Button variant="outline" onClick={resetFilters}>
                        Clear Filters
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredPurchases.length > 0 && (
          <div className={styles.paginationWrapper}>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredPurchases.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) =>
                setCurrentPage(Math.min(Math.max(page, 1), totalPages))
              }
            />
          </div>
        )}
      </section>

      {activeModal === "create" && (
        <Modal
          title="New Purchase Entry"
          subtitle="Add supplier invoice and products received."
          onClose={() => setActiveModal(null)}
          wide
        >
          <form onSubmit={handleCreatePurchase} className={styles.purchaseForm}>
            <div className={styles.formSection}>
              <div className={styles.formSectionTitle}>
                <Truck size={17} />
                Supplier Information
              </div>

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span>Supplier <b>*</b></span>
                  <select
                    className={styles.formControl}
                    value={supplierId}
                    onChange={(event) => setSupplierId(event.target.value)}
                    required
                  >
                    <option value="">Select supplier</option>
                    {supplierOptions.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span>Supplier Invoice / Reference</span>
                  <Input
                    value={supplierInvoice}
                    onChange={(event) => setSupplierInvoice(event.target.value)}
                    placeholder="e.g. INV-1025"
                  />
                </label>

                <label className={styles.field}>
                  <span>Purchase Date <b>*</b></span>
                  <Input
                    type="date"
                    value={purchaseDate}
                    onChange={(event) => setPurchaseDate(event.target.value)}
                    required
                  />
                </label>
              </div>
            </div>

            <div className={styles.formSection}>
              <div className={styles.itemsHeading}>
                <div className={styles.formSectionTitle}>
                  <Package size={17} />
                  Purchase Items
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFormItems((current) => [
                      ...current,
                      createEmptyItem(),
                    ])
                  }
                >
                  <Plus size={15} />
                  Add Item
                </Button>
              </div>

              <div className={styles.itemList}>
                {formItems.map((item, index) => {
                  const selectedProduct = productOptions.find(
                    (product) => product.id === item.productId,
                  );

                  const lineTotal =
                    Math.max(Number(item.quantity) || 0, 0) *
                    Math.max(Number(item.unitCost) || 0, 0);

                  return (
                    <div className={styles.itemRow} key={item.id}>
                      <div className={styles.itemRowTop}>
                        <strong>Item {index + 1}</strong>

                        {formItems.length > 1 && (
                          <button
                            type="button"
                            className={styles.removeItemButton}
                            onClick={() =>
                              setFormItems((current) =>
                                current.filter(
                                  (currentItem) => currentItem.id !== item.id,
                                ),
                              )
                            }
                            aria-label={`Remove item ${index + 1}`}
                          >
                            <Trash2 size={15} />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className={styles.itemFields}>
                        <label
                          className={`${styles.field} ${styles.productField}`}
                        >
                          <span>Product <b>*</b></span>
                          <select
                            className={styles.formControl}
                            value={item.productId}
                            onChange={(event) =>
                              updateFormItem(
                                item.id,
                                "productId",
                                event.target.value,
                              )
                            }
                            required
                          >
                            <option value="">Select product</option>
                            {productOptions.map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name} ({product.sku})
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className={styles.field}>
                          <span>Quantity</span>
                          <Input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={item.quantity}
                            onChange={(event) =>
                              updateFormItem(
                                item.id,
                                "quantity",
                                event.target.value,
                              )
                            }
                          />
                        </label>

                        <label className={styles.field}>
                          <span>Unit Cost (PKR)</span>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitCost}
                            onChange={(event) =>
                              updateFormItem(
                                item.id,
                                "unitCost",
                                event.target.value,
                              )
                            }
                          />
                        </label>

                        <label className={styles.field}>
                          <span>Discount (PKR)</span>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.discount}
                            onChange={(event) =>
                              updateFormItem(
                                item.id,
                                "discount",
                                event.target.value,
                              )
                            }
                          />
                        </label>

                        <label className={styles.field}>
                          <span>Tax (%)</span>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.tax}
                            onChange={(event) =>
                              updateFormItem(item.id, "tax", event.target.value)
                            }
                          />
                        </label>
                      </div>

                      <div className={styles.itemFooter}>
                        <span>
                          {selectedProduct
                            ? selectedProduct.unit
                            : "Unit not selected"}
                        </span>
                        <strong>
                          Line amount: {formatCurrency(lineTotal)}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={styles.formBottomGrid}>
              <div className={styles.formSection}>
                <div className={styles.formSectionTitle}>
                  <Wallet size={17} />
                  Payment Information
                </div>

                <div className={styles.formGrid}>
                  <label className={styles.field}>
                    <span>Payment Status</span>
                    <select
                      className={styles.formControl}
                      value={paymentStatus}
                      onChange={(event) => {
                        setPaymentStatus(event.target.value as PaymentStatus);
                        setPaidAmount("");
                      }}
                    >
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                  </label>

                  <label className={styles.field}>
                    <span>Payment Method</span>
                    <select
                      className={styles.formControl}
                      value={paymentMethod}
                      onChange={(event) => setPaymentMethod(event.target.value)}
                    >
                      <option>Cash</option>
                      <option>Bank Transfer</option>
                      <option>Card</option>
                      <option>Cheque</option>
                    </select>
                  </label>

                  <label className={styles.field}>
                    <span>Paid Amount (PKR)</span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={
                        paymentStatus === "Paid"
                          ? String(formCalculation.total)
                          : paymentStatus === "Unpaid"
                            ? "0"
                            : paidAmount
                      }
                      onChange={(event) => setPaidAmount(event.target.value)}
                      disabled={paymentStatus !== "Partial"}
                      placeholder="Enter paid amount"
                    />
                  </label>
                </div>
              </div>

              <div className={styles.formSection}>
                <div className={styles.formSectionTitle}>
                  <FileText size={17} />
                  Additional Charges
                </div>

                <div className={styles.formGrid}>
                  <label className={styles.field}>
                    <span>Invoice Discount (PKR)</span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={invoiceDiscount}
                      onChange={(event) =>
                        setInvoiceDiscount(event.target.value)
                      }
                    />
                  </label>

                  <label className={styles.field}>
                    <span>Additional Costs (PKR)</span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={additionalCosts}
                      onChange={(event) =>
                        setAdditionalCosts(event.target.value)
                      }
                    />
                  </label>

                  <label className={`${styles.field} ${styles.fullField}`}>
                    <span>Notes</span>
                    <textarea
                      className={styles.formTextarea}
                      rows={3}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Optional purchase notes..."
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className={styles.calculationPanel}>
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(formCalculation.subtotal)}</strong>
              </div>
              <div>
                <span>Item Discount</span>
                <strong>
                  - {formatCurrency(formCalculation.itemDiscount)}
                </strong>
              </div>
              <div>
                <span>Invoice Discount</span>
                <strong>
                  - {formatCurrency(formCalculation.discount)}
                </strong>
              </div>
              <div>
                <span>Tax</span>
                <strong>{formatCurrency(formCalculation.itemTax)}</strong>
              </div>
              <div>
                <span>Additional Costs</span>
                <strong>
                  {formatCurrency(formCalculation.extraCosts)}
                </strong>
              </div>
              <div className={styles.calculationTotal}>
                <span>Grand Total</span>
                <strong>{formatCurrency(formCalculation.total)}</strong>
              </div>
              <div>
                <span>Paid Amount</span>
                <strong>{formatCurrency(calculatedPaid)}</strong>
              </div>
              <div className={styles.dueTotal}>
                <span>Remaining Due</span>
                <strong>
                  {formatCurrency(
                    Math.max(formCalculation.total - calculatedPaid, 0),
                  )}
                </strong>
              </div>
            </div>

            {formError && (
              <div className={styles.formError}>
                <AlertCircle size={16} />
                {formError}
              </div>
            )}

            <div className={styles.demoNotice}>
              <AlertCircle size={16} />
              Demo mode: saving this entry will not update actual stock or
              supplier balances.
            </div>

            <div className={styles.modalFooter}>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveModal(null)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <CheckCircle2 size={16} />
                Save Purchase
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {activeModal === "details" && selectedPurchase && (
        <Modal
          title="Purchase Details"
          subtitle={selectedPurchase.invoiceNumber}
          onClose={() => setActiveModal(null)}
          wide
        >
          <div className={styles.detailTopGrid}>
            <div className={styles.detailInfoCard}>
              <span>Supplier</span>
              <strong>{selectedPurchase.supplier}</strong>
              <small>{selectedPurchase.supplierPhone}</small>
            </div>

            <div className={styles.detailInfoCard}>
              <span>Purchase Date</span>
              <strong>{formatShortDate(selectedPurchase.date)}</strong>
              <small>
                Supplier invoice: {selectedPurchase.supplierInvoice}
              </small>
            </div>

            <div className={styles.detailInfoCard}>
              <span>Payment Status</span>
              <Badge
                className={`${styles.statusBadge} ${getPaymentBadgeClass(
                  selectedPurchase.paymentStatus,
                )}`}
              >
                {selectedPurchase.paymentStatus}
              </Badge>
              <small>{selectedPurchase.paymentMethod}</small>
            </div>

            <div className={styles.detailInfoCard}>
              <span>Purchase Status</span>
              <Badge
                className={`${styles.statusBadge} ${getPurchaseBadgeClass(
                  selectedPurchase.status,
                )}`}
              >
                {selectedPurchase.status}
              </Badge>
              <small>Purchase reference</small>
            </div>
          </div>

          <div className={styles.detailTableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th className={styles.alignRight}>Qty</th>
                  <th className={styles.alignRight}>Unit Cost</th>
                  <th className={styles.alignRight}>Discount</th>
                  <th className={styles.alignRight}>Tax</th>
                </tr>
              </thead>
              <tbody>
                {selectedPurchase.items.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.productName}</strong></td>
                    <td>{item.sku}</td>
                    <td className={styles.alignRight}>
                      {item.quantity} {item.unit}
                    </td>
                    <td className={styles.alignRight}>
                      {formatCurrency(item.unitCost)}
                    </td>
                    <td className={styles.alignRight}>
                      {formatCurrency(item.discount)}
                    </td>
                    <td className={styles.alignRight}>{item.tax}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.detailBottom}>
            <div className={styles.detailNotes}>
              <span>Notes</span>
              <p>{selectedPurchase.notes || "No additional notes."}</p>
            </div>

            <div className={styles.detailTotals}>
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(selectedPurchase.subtotal)}</strong>
              </div>
              <div>
                <span>Discount</span>
                <strong>
                  - {formatCurrency(selectedPurchase.discount)}
                </strong>
              </div>
              <div>
                <span>Tax</span>
                <strong>{formatCurrency(selectedPurchase.tax)}</strong>
              </div>
              <div>
                <span>Additional Costs</span>
                <strong>
                  {formatCurrency(selectedPurchase.additionalCosts)}
                </strong>
              </div>
              <div className={styles.calculationTotal}>
                <span>Total</span>
                <strong>{formatCurrency(selectedPurchase.total)}</strong>
              </div>
              <div>
                <span>Paid</span>
                <strong>{formatCurrency(selectedPurchase.paid)}</strong>
              </div>
              <div className={styles.dueTotal}>
                <span>Outstanding</span>
                <strong>{formatCurrency(selectedPurchase.due)}</strong>
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            {selectedPurchase.status === "Pending" && (
              <Button onClick={() => markAsReceived(selectedPurchase)}>
                <CheckCircle2 size={16} />
                Mark as Received
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setActiveModal(null)}
            >
              Close
            </Button>
          </div>
        </Modal>
      )}

      {activeModal === "return" && selectedPurchase && (
        <Modal
          title="Purchase Return Preview"
          subtitle={`Purchase ${selectedPurchase.invoiceNumber}`}
          onClose={() => setActiveModal(null)}
        >
          <div className={styles.returnNotice}>
            <AlertCircle size={20} />
            <div>
              <strong>Return preview only</strong>
              <p>
                This frontend demo does not post supplier credits, reverse
                payments or change inventory.
              </p>
            </div>
          </div>

          <div className={styles.returnSupplier}>
            <span>Supplier</span>
            <strong>{selectedPurchase.supplier}</strong>
            <small>{selectedPurchase.supplierPhone}</small>
          </div>

          <div className={styles.returnItems}>
            <strong>Purchase items</strong>
            {selectedPurchase.items.map((item) => (
              <div key={item.id}>
                <span>
                  {item.productName} × {item.quantity} {item.unit}
                </span>
                <strong>
                  {formatCurrency(item.quantity * item.unitCost)}
                </strong>
              </div>
            ))}
          </div>

          <div className={styles.returnTotal}>
            <span>Original purchase total</span>
            <strong>{formatCurrency(selectedPurchase.total)}</strong>
          </div>

          <div className={styles.modalFooter}>
            <Button
              variant="outline"
              onClick={() => setActiveModal(null)}
            >
              Close Preview
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

