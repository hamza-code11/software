"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
    Search,
    Download,
    Eye,
    Printer,
    RotateCcw,
    ShoppingCart,
    Wallet,
    Clock3,
    Receipt,
    X,
} from "lucide-react";

import { mockSales, salesSummary } from "../mock/mock-sales";
import type { Sale, SaleStatus } from "../types/sales.types";

import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import { Pagination } from "@/components/app/shared/pagination/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import styles from "./sales-page.module.css";

const PAGE_SIZE = 7;

const statusClass: Record<SaleStatus, string> = {
    Completed: styles.completed,
    Partial: styles.partial,
    Unpaid: styles.unpaid,
    Returned: styles.returned,
};

export function SalesPage() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);

    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
    const [returnSale, setReturnSale] = useState<Sale | null>(null);

    const filteredSales = useMemo(() => {
        const query = search.trim().toLowerCase();

        return mockSales.filter((sale) => {
            const matchesSearch =
                !query ||
                sale.invoiceNumber.toLowerCase().includes(query) ||
                sale.customer.toLowerCase().includes(query) ||
                sale.cashier.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "All" || sale.status === statusFilter;

            const saleDate = new Date(sale.date);
            const today = new Date();

            const matchesDate =
                dateFilter === "All" ||
                (dateFilter === "Today" &&
                    saleDate.toDateString() === today.toDateString()) ||
                (dateFilter === "7 Days" &&
                    saleDate >= new Date(today.getTime() - 7 * 86400000)) ||
                (dateFilter === "30 Days" &&
                    saleDate >= new Date(today.getTime() - 30 * 86400000));

            return matchesSearch && matchesStatus && matchesDate;
        });
    }, [search, statusFilter, dateFilter]);

    const paginatedSales = useMemo(() => {
        const startIndex = (currentPage - 1) * PAGE_SIZE;

        return filteredSales.slice(startIndex, startIndex + PAGE_SIZE);
    }, [filteredSales, currentPage]);

    const resetPagination = () => setCurrentPage(1);

    const handleExport = () => {
        const headers = [
            "Invoice",
            "Date",
            "Customer",
            "Cashier",
            "Items",
            "Total",
            "Paid",
            "Due",
            "Payment Method",
            "Status",
        ];

        const rows = filteredSales.map((sale) => [
            sale.invoiceNumber,
            formatDate(sale.date),
            sale.customer,
            sale.cashier,
            sale.items,
            sale.total,
            sale.paid,
            sale.due,
            sale.paymentMethod,
            sale.status,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) =>
                row
                    .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                    .join(","),
            )
            .join("\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "retailos-sales.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    const closeDialogs = () => {
        setSelectedSale(null);
        setReturnSale(null);
    };

    return (
        <div className={styles.page}>
            {/* Page Header */}
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Sales</h1>
                    <p className={styles.description}>
                        View and manage your sales, payments and customer returns.
                    </p>
                </div>

                <div className={styles.headerActions}>
                    <Button
                        variant="outline"
                        className={styles.exportButton}
                        onClick={handleExport}
                    >
                        <Download size={16} />
                        Export
                    </Button>
                </div>
            </div>

            {/* Sales Summary */}
            <section className={styles.summaryGrid}>
                <SummaryCard
                    title="Total Sales"
                    value={formatCurrency(salesSummary.totalSales)}
                    note="Sales recorded"
                    icon={<ShoppingCart size={19} />}
                />

                <SummaryCard
                    title="Amount Collected"
                    value={formatCurrency(salesSummary.collected)}
                    note="Payments received"
                    icon={<Wallet size={19} />}
                />

                <SummaryCard
                    title="Outstanding Due"
                    value={formatCurrency(salesSummary.outstanding)}
                    note="Pending customer payments"
                    icon={<Clock3 size={19} />}
                    highlight="warning"
                />

                <SummaryCard
                    title="Total Returns"
                    value={formatCurrency(salesSummary.totalReturns)}
                    note="Returned sale value"
                    icon={<RotateCcw size={19} />}
                />
            </section>

            {/* Sales Table */}
            <section className={styles.tableSection}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2 className={styles.sectionTitle}>Sales Transactions</h2>
                        <p className={styles.sectionDescription}>
                            Review invoices, payment status and sale activity.
                        </p>
                    </div>

                    <Badge variant="secondary" className={styles.countBadge}>
                        {filteredSales.length} Records
                    </Badge>
                </div>

                {/* Filters */}
                <div className={styles.toolbar}>
                    <div className={styles.searchWrapper}>
                        <Search size={17} />

                        <Input
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                resetPagination();
                            }}
                            placeholder="Search invoice, customer or cashier..."
                            className={styles.searchInput}
                        />
                    </div>

                    <div className={styles.filters}>
                        <select
                            value={dateFilter}
                            onChange={(event) => {
                                setDateFilter(event.target.value);
                                resetPagination();
                            }}
                            className={styles.filterSelect}
                            aria-label="Filter by date"
                        >
                            <option value="All">All Dates</option>
                            <option value="Today">Today</option>
                            <option value="7 Days">Last 7 Days</option>
                            <option value="30 Days">Last 30 Days</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(event) => {
                                setStatusFilter(event.target.value);
                                resetPagination();
                            }}
                            className={styles.filterSelect}
                            aria-label="Filter by status"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Completed">Completed</option>
                            <option value="Partial">Partial</option>
                            <option value="Unpaid">Unpaid</option>
                            <option value="Returned">Returned</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Invoice</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Cashier</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Paid</th>
                                <th>Due</th>
                                <th>Status</th>
                                <th className={styles.actionHeading}>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {paginatedSales.map((sale) => (
                                <tr key={sale.id}>
                                    <td>
                                        <span className={styles.invoiceNumber}>
                                            {sale.invoiceNumber}
                                        </span>
                                    </td>

                                    <td className={styles.dateCell}>
                                        {formatDate(sale.date)}
                                    </td>

                                    <td>
                                        <span className={styles.customerName}>
                                            {sale.customer}
                                        </span>
                                    </td>

                                    <td>{sale.cashier}</td>

                                    <td>{sale.items}</td>

                                    <td className={styles.amountCell}>
                                        {formatCurrency(sale.total)}
                                    </td>

                                    <td className={styles.paidCell}>
                                        {formatCurrency(sale.paid)}
                                    </td>

                                    <td className={sale.due > 0 ? styles.dueCell : ""}>
                                        {formatCurrency(sale.due)}
                                    </td>

                                    <td>
                                        <Badge
                                            className={`${styles.status} ${statusClass[sale.status]}`}
                                        >
                                            {sale.status}
                                        </Badge>
                                    </td>

                                    <td>
                                        <div className={styles.rowActions}>
                                            <button
                                                type="button"
                                                className={styles.iconButton}
                                                title="View sale"
                                                aria-label={`View ${sale.invoiceNumber}`}
                                                onClick={() => setSelectedSale(sale)}
                                            >
                                                <Eye size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                className={styles.iconButton}
                                                title="Print invoice"
                                                aria-label={`Print ${sale.invoiceNumber}`}
                                                onClick={() => window.print()}
                                            >
                                                <Printer size={16} />
                                            </button>

                                            {sale.status !== "Returned" && (
                                                <button
                                                    type="button"
                                                    className={`${styles.iconButton} ${styles.returnAction}`}
                                                    title="Process return"
                                                    aria-label={`Return ${sale.invoiceNumber}`}
                                                    onClick={() => setReturnSale(sale)}
                                                >
                                                    <RotateCcw size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {paginatedSales.length === 0 && (
                                <tr>
                                    <td colSpan={10}>
                                        <div className={styles.emptyState}>
                                            <Receipt size={28} />
                                            <strong>No sales found</strong>
                                            <span>
                                                Try changing your search or filters.
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Dynamic Pagination */}
                <div className={styles.paginationWrapper}>
                    <Pagination
                        currentPage={currentPage}
                        totalItems={filteredSales.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setCurrentPage}
                    />
                </div>
            </section>

            {/* Sale Details Dialog */}
            {selectedSale && (
                <Dialog onClose={closeDialogs} title="Sale Details">
                    <div className={styles.dialogContent}>
                        <div className={styles.dialogInvoice}>
                            <span>Invoice Number</span>
                            <strong>{selectedSale.invoiceNumber}</strong>
                        </div>

                        <div className={styles.detailGrid}>
                            <Detail
                                label="Date"
                                value={formatDate(selectedSale.date)}
                            />

                            <Detail
                                label="Customer"
                                value={selectedSale.customer}
                            />

                            <Detail
                                label="Cashier"
                                value={selectedSale.cashier}
                            />

                            <Detail
                                label="Payment Method"
                                value={selectedSale.paymentMethod}
                            />

                            <Detail
                                label="Items"
                                value={String(selectedSale.items)}
                            />

                            <Detail
                                label="Status"
                                value={selectedSale.status}
                            />
                        </div>

                        <div className={styles.amountBreakdown}>
                            <Detail
                                label="Total Amount"
                                value={formatCurrency(selectedSale.total)}
                            />

                            <Detail
                                label="Paid Amount"
                                value={formatCurrency(selectedSale.paid)}
                            />

                            <Detail
                                label="Outstanding Due"
                                value={formatCurrency(selectedSale.due)}
                            />
                        </div>

                        <p className={styles.dialogNote}>
                            This is a demonstration view using sample data. Invoice item
                            details and payment history will be connected when backend
                            development begins.
                        </p>
                    </div>
                </Dialog>
            )}

            {/* Return Dialog */}
            {returnSale && (
                <Dialog onClose={closeDialogs} title="Initiate Sale Return">
                    <div className={styles.dialogContent}>
                        <div className={styles.dialogInvoice}>
                            <span>Selected Invoice</span>
                            <strong>{returnSale.invoiceNumber}</strong>
                        </div>

                        <p className={styles.returnWarning}>
                            A return should be recorded as a separate reversal transaction.
                            The original sale must not be deleted.
                        </p>

                        <Detail
                            label="Customer"
                            value={returnSale.customer}
                        />

                        <Detail
                            label="Original Sale Total"
                            value={formatCurrency(returnSale.total)}
                        />

                        <div className={styles.dialogActions}>
                            <Button variant="outline" onClick={closeDialogs}>
                                Cancel
                            </Button>

                            <Button
                                onClick={closeDialogs}
                                className={styles.primaryButton}
                            >
                                Continue
                            </Button>
                        </div>

                        <p className={styles.dialogNote}>
                            Demo only: this button does not post a return or change stock.
                        </p>
                    </div>
                </Dialog>
            )}
        </div>
    );
}

/* Summary Card */

function SummaryCard({
    title,
    value,
    note,
    icon,
    highlight,
}: {
    title: string;
    value: string;
    note: string;
    icon: ReactNode;
    highlight?: "warning";
}) {
    return (
        <div className={styles.summaryCard}>
            <div className={styles.summaryTop}>
                <span className={styles.summaryLabel}>{title}</span>

                <span
                    className={`${styles.summaryIcon} ${highlight === "warning" ? styles.warningIcon : ""
                        }`}
                >
                    {icon}
                </span>
            </div>

            <strong className={styles.summaryValue}>{value}</strong>

            <span className={styles.summaryNote}>{note}</span>
        </div>
    );
}

/* Detail Item */

function Detail({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className={styles.detailItem}>
            <span>{label}</span>
            <strong>{value}</strong>
        </div>
    );
}

/* Reusable Dialog */

function Dialog({
    title,
    children,
    onClose,
}: {
    title: string;
    children: ReactNode;
    onClose: () => void;
}) {
    return (
        <div
            className={styles.dialogOverlay}
            onMouseDown={onClose}
        >
            <section
                className={styles.dialog}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className={styles.dialogHeader}>
                    <h3>{title}</h3>

                    <button
                        type="button"
                        className={styles.iconButton}
                        onClick={onClose}
                        aria-label="Close dialog"
                    >
                        <X size={18} />
                    </button>
                </div>

                {children}
            </section>
        </div>
    );
}