
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Eye,
  X,
  CreditCard,
  CheckCircle2,
  Clock3,
  AlertCircle,
  RotateCcw,
  Wallet,
  ArrowUpRight,
} from "lucide-react";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Pagination } from "@/components/ui/pagination/pagination";

import { initialPayments } from "../mock/payments-data";
import type {
  Payment,
  PaymentStatus,
  PaymentMethod,
} from "../types/payment";

import styles from "./PaymentsView.module.css";

const PAGE_SIZE = 8;

const statusLabels: Record<PaymentStatus, string> = {
  successful: "Successful",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const methodLabels: Record<PaymentMethod, string> = {
  "Bank Transfer": "Bank Transfer",
  JazzCash: "JazzCash",
  EasyPaisa: "EasyPaisa",
  Card: "Card",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

export function PaymentsView() {
  const [payments] = useState<Payment[]>(initialPayments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  const filteredPayments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !normalizedSearch ||
        payment.transactionId.toLowerCase().includes(normalizedSearch) ||
        payment.referenceNumber.toLowerCase().includes(normalizedSearch) ||
        payment.businessName.toLowerCase().includes(normalizedSearch) ||
        payment.businessId.toLowerCase().includes(normalizedSearch) ||
        payment.plan.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" || payment.status === statusFilter;

      const matchesMethod =
        methodFilter === "all" || payment.method === methodFilter;

      const paymentDate = new Date(payment.paidAt);
      const now = new Date();

      let matchesDate = true;

      if (dateFilter === "7days") {
        const fromDate = new Date();
        fromDate.setDate(now.getDate() - 7);
        matchesDate = paymentDate >= fromDate && paymentDate <= now;
      }

      if (dateFilter === "30days") {
        const fromDate = new Date();
        fromDate.setDate(now.getDate() - 30);
        matchesDate = paymentDate >= fromDate && paymentDate <= now;
      }

      if (dateFilter === "thisMonth") {
        matchesDate =
          paymentDate.getMonth() === now.getMonth() &&
          paymentDate.getFullYear() === now.getFullYear();
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesMethod &&
        matchesDate
      );
    });
  }, [payments, search, statusFilter, methodFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPayments.length / PAGE_SIZE)
  );

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const successfulPayments = payments.filter(
    (payment) => payment.status === "successful"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending"
  );

  const failedPayments = payments.filter(
    (payment) => payment.status === "failed"
  );

  const collectedAmount = successfulPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const pendingAmount = pendingPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const failedAmount = failedPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const handleFilterChange = (callback: () => void) => {
    callback();
    setCurrentPage(1);
  };

  const getStatusClass = (status: PaymentStatus) => {
    switch (status) {
      case "successful":
        return styles.successful;
      case "pending":
        return styles.pending;
      case "failed":
        return styles.failed;
      case "refunded":
        return styles.refunded;
      default:
        return "";
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Payments"
        description="Review subscription payments, transactions and payment issues."
      />

      {/* Summary Cards */}
      <section className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.greenIcon}`}>
            <Wallet size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Total Collected</span>
            <strong>{formatCurrency(collectedAmount)}</strong>
            <span className={styles.statHint}>Successful payments</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blueIcon}`}>
            <Clock3 size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Pending Amount</span>
            <strong>{formatCurrency(pendingAmount)}</strong>
            <span className={styles.statHint}>
              {pendingPayments.length} pending transactions
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.amberIcon}`}>
            <AlertCircle size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Failed Payments</span>
            <strong>{failedPayments.length}</strong>
            <span className={styles.statHint}>
              {formatCurrency(failedAmount)} unsuccessful
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
            <CreditCard size={20} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Total Transactions</span>
            <strong>{payments.length}</strong>
            <span className={styles.statHint}>All recorded payments</span>
          </div>
        </div>
      </section>

      {/* Payments Table Panel */}
      <section className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Payment Transactions</h2>
            <p>Search and manage subscription payment records.</p>
          </div>

          <span className={styles.resultCount}>
            {filteredPayments.length} results
          </span>
        </div>

        {/* Search and Filters */}
        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="search"
              placeholder="Search transaction, business or reference..."
              value={search}
              onChange={(event) =>
                handleFilterChange(() => setSearch(event.target.value))
              }
            />
          </div>

          <div className={styles.filterSelect}>
            <SlidersHorizontal size={16} />
            <select
              aria-label="Filter by payment status"
              value={statusFilter}
              onChange={(event) =>
                handleFilterChange(() => setStatusFilter(event.target.value))
              }
            >
              <option value="all">All Status</option>
              <option value="successful">Successful</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className={styles.filterSelect}>
            <CreditCard size={16} />
            <select
              aria-label="Filter by payment method"
              value={methodFilter}
              onChange={(event) =>
                handleFilterChange(() => setMethodFilter(event.target.value))
              }
            >
              <option value="all">All Methods</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="JazzCash">JazzCash</option>
              <option value="EasyPaisa">EasyPaisa</option>
              <option value="Card">Card</option>
            </select>
          </div>

          <div className={styles.filterSelect}>
            <select
              aria-label="Filter by payment date"
              value={dateFilter}
              onChange={(event) =>
                handleFilterChange(() => setDateFilter(event.target.value))
              }
            >
              <option value="all">All Dates</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>BUSINESS</th>
                <th>PLAN</th>
                <th>AMOUNT</th>
                <th>METHOD</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {paginatedPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <div className={styles.transactionCell}>
                      <strong>{payment.transactionId}</strong>
                      <span>Ref: {payment.referenceNumber}</span>
                    </div>
                  </td>

                  <td>
                    <div className={styles.businessCell}>
                      <strong>{payment.businessName}</strong>
                      <span>{payment.businessId}</span>
                    </div>
                  </td>

                  <td>
                    <span className={styles.planBadge}>
                      {payment.plan}
                    </span>
                  </td>

                  <td>
                    <strong className={styles.amount}>
                      {formatCurrency(payment.amount)}
                    </strong>
                  </td>

                  <td className={styles.methodCell}>
                    {methodLabels[payment.method]}
                  </td>

                  <td className={styles.dateCell}>
                    {formatDate(payment.paidAt)}
                  </td>

                  <td>
                    <span
                      className={`${styles.statusBadge} ${getStatusClass(
                        payment.status
                      )}`}
                    >
                      {statusLabels[payment.status]}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={styles.actionButton}
                      aria-label={`View ${payment.transactionId}`}
                      title="View payment details"
                      onClick={() => setSelectedPayment(payment)}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {paginatedPayments.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.emptyState}>
                      <div className={styles.emptyIcon}>
                        <CreditCard size={24} />
                      </div>
                      <strong>No payments found</strong>
                      <p>
                        Try changing your search or filters to find payment
                        records.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("all");
                          setMethodFilter("all");
                          setDateFilter("all");
                          setCurrentPage(1);
                        }}
                      >
                        <RotateCcw size={14} />
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className={styles.paginationRow}>
          <span className={styles.showingText}>
            Showing{" "}
            <strong>
              {filteredPayments.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              –
              {Math.min(currentPage * PAGE_SIZE, filteredPayments.length)}
            </strong>{" "}
            of <strong>{filteredPayments.length}</strong>
          </span>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredPayments.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.panelFooter}>
          <span>
            Showing {filteredPayments.length} of {payments.length} payment
            transactions
          </span>
          <span className={styles.footerInfo}>
            <CheckCircle2 size={15} />
            Payment history is read-only
          </span>
        </div>
      </section>

      {/* Payment Details Drawer */}
      {selectedPayment && (
        <div
          className={styles.drawerOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPayment(null);
            }
          }}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-drawer-title"
          >
            <div className={styles.drawerHeader}>
              <div>
                <span className={styles.drawerEyebrow}>
                  PAYMENT DETAILS
                </span>
                <h2 id="payment-drawer-title">Transaction details</h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close details"
                onClick={() => setSelectedPayment(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <div className={styles.drawerAmount}>
                <span>Payment amount</span>
                <strong>{formatCurrency(selectedPayment.amount)}</strong>
                <span
                  className={`${styles.statusBadge} ${getStatusClass(
                    selectedPayment.status
                  )}`}
                >
                  {statusLabels[selectedPayment.status]}
                </span>
              </div>

              <div className={styles.detailSection}>
                <h3>Transaction information</h3>
                <DetailRow
                  label="Transaction ID"
                  value={selectedPayment.transactionId}
                />
                <DetailRow
                  label="Reference number"
                  value={selectedPayment.referenceNumber}
                />
                <DetailRow
                  label="Payment date"
                  value={formatDate(selectedPayment.paidAt)}
                />
                <DetailRow
                  label="Payment method"
                  value={methodLabels[selectedPayment.method]}
                />
                <DetailRow
                  label="Description"
                  value={selectedPayment.description}
                />
              </div>

              <div className={styles.detailSection}>
                <h3>Business information</h3>
                <DetailRow
                  label="Business name"
                  value={selectedPayment.businessName}
                />
                <DetailRow
                  label="Business ID"
                  value={selectedPayment.businessId}
                />
                <DetailRow
                  label="Subscription plan"
                  value={selectedPayment.plan}
                />
                <DetailRow
                  label="Subscription ID"
                  value={selectedPayment.subscriptionId}
                />
              </div>
            </div>

            <div className={styles.drawerFooter}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setSelectedPayment(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className={styles.detailRow}>
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}


