"use client";

import { useMemo, useState } from "react";
import {
  Banknote,
  Check,
  ChevronRight,
  CircleDollarSign,
  Download,
  Eye,
  FileText,
  Mail,
  MapPin,
  Phone,
  Plus,
  Printer,
  Search,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import { mockCustomers } from "../mock/mock-customers";
import type {
  Customer,
  CustomerFormValues,
  CustomerLedgerEntry,
} from "../types/customer.types";

import styles from "./customers.module.css";

const PAGE_SIZE = 6;

const emptyForm: CustomerFormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  openingBalance: "0",
  creditLimit: "0",
};

function dateOnly(value: string) {
  return formatDate(value, {
    hour: undefined,
    minute: undefined,
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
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
  icon: LucideIcon;
  tone: "primary" | "warning" | "success" | "neutral";
}) {
  return (
    <article className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <span className={styles.summaryTitle}>{title}</span>

        <span className={`${styles.summaryIcon} ${styles[tone]}`}>
          <Icon size={18} />
        </span>
      </div>

      <strong className={styles.summaryValue}>{value}</strong>

      <p className={styles.summaryDescription}>{description}</p>
    </article>
  );
}

function StatusBadge({ status }: { status: Customer["status"] }) {
  return (
    <Badge
      className={`${styles.statusBadge} ${
        status === "Active" ? styles.active : styles.inactive
      }`}
    >
      {status}
    </Badge>
  );
}

function DueBadge({ amount }: { amount: number }) {
  return amount > 0 ? (
    <span className={styles.dueAmount}>{formatCurrency(amount)}</span>
  ) : (
    <span className={styles.clearAmount}>Clear</span>
  );
}

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dueFilter, setDueFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  const [activeTab, setActiveTab] = useState<
    "overview" | "sales" | "ledger" | "payments"
  >("overview");

  const [modal, setModal] = useState<"create" | "payment" | null>(null);

  const [form, setForm] = useState<CustomerFormValues>(emptyForm);

  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<"Cash" | "Bank" | "Card">("Cash");
  const [paymentNote, setPaymentNote] = useState("");

  const [formError, setFormError] = useState("");
  const [feedback, setFeedback] = useState("");

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        !query ||
        [
          customer.name,
          customer.phone,
          customer.email ?? "",
          customer.address,
          customer.id,
        ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      const matchesDue =
        dueFilter === "All" ||
        (dueFilter === "With due" && customer.outstanding > 0) ||
        (dueFilter === "No due" && customer.outstanding === 0);

      return matchesSearch && matchesStatus && matchesDue;
    });
  }, [customers, search, statusFilter, dueFilter]);

  const pageCount = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE),
  );

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const summary = useMemo(
    () => ({
      total: customers.length,

      active: customers.filter(
        (customer) => customer.status === "Active",
      ).length,

      receivables: customers.reduce(
        (sum, customer) => sum + customer.outstanding,
        0,
      ),

      dueCustomers: customers.filter(
        (customer) => customer.outstanding > 0,
      ).length,
    }),
    [customers],
  );

  function updateFilter(callback: () => void) {
    callback();
    setCurrentPage(1);
  }

  function openCreateModal() {
    setForm(emptyForm);
    setFormError("");
    setModal("create");
  }

  function handleCreateCustomer(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const openingBalance = Number(form.openingBalance || 0);
    const creditLimit = Number(form.creditLimit || 0);

    if (!form.name.trim() || !form.phone.trim()) {
      setFormError("Customer name and phone number are required.");
      return;
    }

    if (
      !Number.isFinite(openingBalance) ||
      openingBalance < 0 ||
      !Number.isFinite(creditLimit) ||
      creditLimit < 0
    ) {
      setFormError(
        "Opening balance and credit limit must be valid non-negative amounts.",
      );
      return;
    }

    const normalizedPhone = form.phone.replace(/\D/g, "");

    const duplicatePhone = customers.some(
      (customer) =>
        customer.phone.replace(/\D/g, "") === normalizedPhone,
    );

    if (duplicatePhone) {
      setFormError("A customer with this phone number already exists.");
      return;
    }

    const date = new Date().toISOString().slice(0, 10);

    const newCustomer: Customer = {
      id: `CUS-${String(customers.length + 1).padStart(3, "0")}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      address: form.address.trim(),
      openingBalance,
      creditLimit,
      totalSales: 0,
      totalPaid: 0,
      outstanding: openingBalance,
      status: "Active",
      createdAt: date,
      sales: [],
      payments: [],

      ledger:
        openingBalance > 0
          ? [
              {
                id: `LED-${Date.now()}`,
                date,
                reference: "OPENING",
                description: "Opening balance",
                type: "Opening Balance",
                debit: openingBalance,
                credit: 0,
                balance: openingBalance,
              },
            ]
          : [],
    };

    setCustomers((previous) => [newCustomer, ...previous]);
    setCurrentPage(1);
    setModal(null);
    setFeedback("Customer added to the local demo list.");
  }

  function openPaymentModal(customer: Customer) {
    setSelectedCustomer(customer);
    setPaymentAmount("");
    setPaymentMethod("Cash");
    setPaymentNote("");
    setFormError("");
    setModal("payment");
  }

  function handlePayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCustomer) return;

    const amount = Number(paymentAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter a valid payment amount.");
      return;
    }

    if (amount > selectedCustomer.outstanding) {
      setFormError(
        "Payment cannot be greater than the outstanding balance.",
      );
      return;
    }

    const date = new Date().toISOString().slice(0, 10);

    const receiptNumber = `RCT-DEMO-${String(Date.now()).slice(-6)}`;

    const nextBalance = selectedCustomer.outstanding - amount;

    const payment = {
      id: `PAY-${Date.now()}`,
      receiptNumber,
      date,
      amount,
      method: paymentMethod,
      note: paymentNote.trim() || undefined,
    };

    const ledgerEntry: CustomerLedgerEntry = {
      id: `LED-${Date.now()}`,
      date,
      reference: receiptNumber,
      description: "Customer payment collection",
      type: "Payment",
      debit: 0,
      credit: amount,
      balance: nextBalance,
    };

    setCustomers((previous) =>
      previous.map((customer) =>
        customer.id === selectedCustomer.id
          ? {
              ...customer,
              outstanding: nextBalance,
              totalPaid: customer.totalPaid + amount,
              payments: [payment, ...customer.payments],
              ledger: [...customer.ledger, ledgerEntry],
            }
          : customer,
      ),
    );

    setSelectedCustomer((previous) =>
      previous
        ? {
            ...previous,
            outstanding: nextBalance,
            totalPaid: previous.totalPaid + amount,
            payments: [payment, ...previous.payments],
            ledger: [...previous.ledger, ledgerEntry],
          }
        : previous,
    );

    setModal(null);

    setFeedback(
      `Payment of ${formatCurrency(amount)} recorded in the local demo.`,
    );
  }

  function exportCustomers() {
    const headers = [
      "Customer ID",
      "Name",
      "Phone",
      "Address",
      "Total Sales",
      "Outstanding",
      "Credit Limit",
      "Status",
    ];

    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.phone,
      customer.address,
      customer.totalSales,
      customer.outstanding,
      customer.creditLimit,
      customer.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value).replace(/"/g, '""')}"`,
          )
          .join(","),
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );

    const link = document.createElement("a");

    link.href = url;
    link.download = "retailos-customers.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function printStatement(customer: Customer) {
    const rows = customer.ledger
      .map(
        (entry) => `
          <tr>
            <td>${escapeHtml(dateOnly(entry.date))}</td>
            <td>${escapeHtml(entry.reference)}</td>
            <td>${escapeHtml(entry.description)}</td>
            <td>${entry.debit ? formatCurrency(entry.debit) : "—"}</td>
            <td>${entry.credit ? formatCurrency(entry.credit) : "—"}</td>
            <td>${formatCurrency(entry.balance)}</td>
          </tr>
        `,
      )
      .join("");

    const content = `
      <!doctype html>
      <html>
        <head>
          <title>Customer Statement</title>
          <style>
            body {
              font: 13px Arial, sans-serif;
              padding: 28px;
              color: #172d23;
            }

            h1 {
              font-size: 20px;
            }

            p {
              color: #64736a;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 22px;
            }

            th,
            td {
              text-align: left;
              padding: 10px;
              border-bottom: 1px solid #ddd;
            }

            th {
              background: #f5f7f6;
            }

            .total {
              margin-top: 20px;
              font-size: 16px;
              font-weight: bold;
            }
          </style>
        </head>

        <body>
          <h1>Customer Statement</h1>

          <p>
            ${escapeHtml(customer.name)}
            · ${escapeHtml(customer.phone)}
            · ${escapeHtml(customer.address)}
          </p>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Reference</th>
                <th>Description</th>
                <th>Debit</th>
                <th>Credit</th>
                <th>Balance</th>
              </tr>
            </thead>

            <tbody>
              ${
                rows ||
                '<tr><td colspan="6">No ledger entries available</td></tr>'
              }
            </tbody>
          </table>

          <div class="total">
            Outstanding balance: ${formatCurrency(customer.outstanding)}
          </div>

          <script>
            window.onload = () => window.print();
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=700",
    );

    if (!printWindow) {
      setFeedback("Please allow pop-ups to print the statement.");
      return;
    }

    printWindow.document.write(content);
    printWindow.document.close();
  }

  function showCustomer(customer: Customer) {
    setSelectedCustomer(customer);
    setActiveTab("overview");
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>
            Parties <ChevronRight size={13} /> Customers
          </div>

          <h1>Customers</h1>

          <p>
            Manage customer details, sales activity and outstanding
            receivables.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button variant="outline" onClick={exportCustomers}>
            <Download size={16} />
            Export
          </Button>

          <Button onClick={openCreateModal}>
            <Plus size={16} />
            Add Customer
          </Button>
        </div>
      </header>

      {feedback && (
        <div className={styles.feedback} role="status">
          <Check size={15} />
          {feedback}

          <button
            onClick={() => setFeedback("")}
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <section className={styles.summaryGrid}>
        <SummaryCard
          title="Total Customers"
          value={summary.total.toLocaleString("en-PK")}
          description="All customer records"
          icon={Users}
          tone="primary"
        />

        <SummaryCard
          title="Active Customers"
          value={summary.active.toLocaleString("en-PK")}
          description="Currently active accounts"
          icon={Check}
          tone="success"
        />

        <SummaryCard
          title="Total Receivables"
          value={formatCurrency(summary.receivables)}
          description="Outstanding customer balance"
          icon={Wallet}
          tone="warning"
        />

        <SummaryCard
          title="Customers with Due"
          value={summary.dueCustomers.toLocaleString("en-PK")}
          description="Accounts with unpaid balances"
          icon={CircleDollarSign}
          tone="neutral"
        />
      </section>

      <section className={styles.contentCard}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Customer Directory</h2>
            <p>
              Search customers and review their account balances.
            </p>
          </div>

          <span className={styles.recordCount}>
            {filteredCustomers.length} records
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={16} />

            <Input
              value={search}
              placeholder="Search name, phone, email or customer ID..."
              onChange={(event) =>
                updateFilter(() => setSearch(event.target.value))
              }
            />
          </div>

          <select
            className={styles.filterSelect}
            value={statusFilter}
            onChange={(event) =>
              updateFilter(() => setStatusFilter(event.target.value))
            }
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            className={styles.filterSelect}
            value={dueFilter}
            onChange={(event) =>
              updateFilter(() => setDueFilter(event.target.value))
            }
            aria-label="Filter by balance"
          >
            <option value="All">All balances</option>
            <option value="With due">With due</option>
            <option value="No due">No due</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Total Sales</th>
                <th>Outstanding</th>
                <th>Credit Limit</th>
                <th>Status</th>
                <th className={styles.alignRight}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <div className={styles.customerCell}>
                      <span className={styles.avatar}>
                        {getInitials(customer.name)}
                      </span>

                      <span>
                        <strong>{customer.name}</strong>
                        <small>{customer.id}</small>
                      </span>
                    </div>
                  </td>

                  <td>{customer.phone}</td>

                  <td className={styles.moneyCell}>
                    {formatCurrency(customer.totalSales)}
                  </td>

                  <td>
                    <DueBadge amount={customer.outstanding} />
                  </td>

                  <td>
                    {customer.creditLimit
                      ? formatCurrency(customer.creditLimit)
                      : "—"}
                  </td>

                  <td>
                    <StatusBadge status={customer.status} />
                  </td>

                  <td>
                    <div className={styles.rowActions}>
                      <button
                        className={styles.iconButton}
                        onClick={() => showCustomer(customer)}
                        title="View customer"
                        aria-label={`View ${customer.name}`}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        className={styles.iconButton}
                        onClick={() => openPaymentModal(customer)}
                        title="Record payment"
                        aria-label={`Record payment for ${customer.name}`}
                        disabled={customer.outstanding <= 0}
                      >
                        <Banknote size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyState}>
                      <Users size={25} />

                      <strong>No customers found</strong>

                      <p>
                        Try changing your search or filters.
                      </p>

                      <Button
                        variant="outline"
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("All");
                          setDueFilter("All");
                          setCurrentPage(1);
                        }}
                      >
                        Clear filters
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredCustomers.length > 0 && (
          <div className={styles.paginationWrapper}>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredCustomers.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) =>
                setCurrentPage(
                  Math.min(Math.max(page, 1), pageCount),
                )
              }
            />
          </div>
        )}
      </section>

      {selectedCustomer && !modal && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <section
            className={`${styles.modal} ${styles.profileModal}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-profile-title"
          >
            <header className={styles.modalHeader}>
              <div className={styles.profileHeading}>
                <span className={styles.profileAvatar}>
                  {getInitials(selectedCustomer.name)}
                </span>

                <div>
                  <h2 id="customer-profile-title">
                    {selectedCustomer.name}
                  </h2>

                  <p>
                    {selectedCustomer.id} · Customer profile
                  </p>
                </div>

                <StatusBadge status={selectedCustomer.status} />
              </div>

              <button
                className={styles.closeButton}
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </header>

            <div className={styles.profileContact}>
              <span>
                <Phone size={14} />
                {selectedCustomer.phone}
              </span>

              {selectedCustomer.email && (
                <span>
                  <Mail size={14} />
                  {selectedCustomer.email}
                </span>
              )}

              <span>
                <MapPin size={14} />
                {selectedCustomer.address || "Address not provided"}
              </span>
            </div>

            <div className={styles.profileStats}>
              <div>
                <span>Total Sales</span>
                <strong>
                  {formatCurrency(selectedCustomer.totalSales)}
                </strong>
              </div>

              <div>
                <span>Total Collected</span>
                <strong>
                  {formatCurrency(selectedCustomer.totalPaid)}
                </strong>
              </div>

              <div>
                <span>Outstanding</span>
                <strong
                  className={
                    selectedCustomer.outstanding > 0
                      ? styles.dueAmount
                      : styles.clearAmount
                  }
                >
                  {formatCurrency(selectedCustomer.outstanding)}
                </strong>
              </div>

              <div>
                <span>Credit Limit</span>
                <strong>
                  {selectedCustomer.creditLimit
                    ? formatCurrency(selectedCustomer.creditLimit)
                    : "Not set"}
                </strong>
              </div>
            </div>

            <nav
              className={styles.tabs}
              aria-label="Customer profile sections"
            >
              {(
                ["overview", "sales", "ledger", "payments"] as const
              ).map((tab) => (
                <button
                  key={tab}
                  className={
                    activeTab === tab ? styles.activeTab : ""
                  }
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "overview"
                    ? "Overview"
                    : tab === "sales"
                      ? "Sales History"
                      : tab === "ledger"
                        ? "Receivable Ledger"
                        : "Payments"}
                </button>
              ))}
            </nav>

            <div className={styles.profileBody}>
              {activeTab === "overview" && (
                <div className={styles.overviewGrid}>
                  <article className={styles.infoPanel}>
                    <h3>Account information</h3>

                    <div>
                      <span>Customer since</span>
                      <strong>
                        {dateOnly(selectedCustomer.createdAt)}
                      </strong>
                    </div>

                    <div>
                      <span>Opening balance</span>
                      <strong>
                        {formatCurrency(
                          selectedCustomer.openingBalance,
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>Credit availability</span>
                      <strong>
                        {selectedCustomer.creditLimit
                          ? formatCurrency(
                              Math.max(
                                0,
                                selectedCustomer.creditLimit -
                                  selectedCustomer.outstanding,
                              ),
                            )
                          : "No limit set"}
                      </strong>
                    </div>
                  </article>

                  <article className={styles.infoPanel}>
                    <h3>Recent activity</h3>

                    {selectedCustomer.sales
                      .slice(0, 3)
                      .map((sale) => (
                        <div
                          className={styles.activityRow}
                          key={sale.id}
                        >
                          <span>
                            <FileText size={15} />

                            <span>
                              <strong>{sale.invoiceNumber}</strong>
                              <small>{dateOnly(sale.date)}</small>
                            </span>
                          </span>

                          <strong>
                            {formatCurrency(sale.total)}
                          </strong>
                        </div>
                      ))}

                    {selectedCustomer.sales.length === 0 && (
                      <p className={styles.mutedText}>
                        No sales recorded yet.
                      </p>
                    )}
                  </article>
                </div>
              )}

              {activeTab === "sales" && (
                <div className={styles.innerTableWrap}>
                  <table className={styles.innerTable}>
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Paid</th>
                        <th>Due</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedCustomer.sales.map((sale) => (
                        <tr key={sale.id}>
                          <td>{sale.invoiceNumber}</td>
                          <td>{dateOnly(sale.date)}</td>
                          <td>{formatCurrency(sale.total)}</td>
                          <td>{formatCurrency(sale.paid)}</td>
                          <td>{formatCurrency(sale.due)}</td>
                          <td>
                            <Badge
                              className={`${styles.statusBadge} ${
                                sale.status === "Paid"
                                  ? styles.active
                                  : styles.inactive
                              }`}
                            >
                              {sale.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}

                      {selectedCustomer.sales.length === 0 && (
                        <tr>
                          <td colSpan={6} className={styles.noRows}>
                            No sales history available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "ledger" && (
                <div className={styles.innerTableWrap}>
                  <table className={styles.innerTable}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Reference</th>
                        <th>Description</th>
                        <th>Debit</th>
                        <th>Credit</th>
                        <th>Balance</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedCustomer.ledger.map((entry) => (
                        <tr key={entry.id}>
                          <td>{dateOnly(entry.date)}</td>
                          <td>{entry.reference}</td>
                          <td>{entry.description}</td>
                          <td>
                            {entry.debit
                              ? formatCurrency(entry.debit)
                              : "—"}
                          </td>
                          <td>
                            {entry.credit
                              ? formatCurrency(entry.credit)
                              : "—"}
                          </td>
                          <td>{formatCurrency(entry.balance)}</td>
                        </tr>
                      ))}

                      {selectedCustomer.ledger.length === 0 && (
                        <tr>
                          <td colSpan={6} className={styles.noRows}>
                            No ledger entries available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "payments" && (
                <div className={styles.innerTableWrap}>
                  <table className={styles.innerTable}>
                    <thead>
                      <tr>
                        <th>Receipt</th>
                        <th>Date</th>
                        <th>Method</th>
                        <th>Note</th>
                        <th>Amount</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedCustomer.payments.map((payment) => (
                        <tr key={payment.id}>
                          <td>{payment.receiptNumber}</td>
                          <td>{dateOnly(payment.date)}</td>
                          <td>{payment.method}</td>
                          <td>{payment.note || "—"}</td>
                          <td>{formatCurrency(payment.amount)}</td>
                        </tr>
                      ))}

                      {selectedCustomer.payments.length === 0 && (
                        <tr>
                          <td colSpan={5} className={styles.noRows}>
                            No payments recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <footer className={styles.modalFooter}>
              <Button
                variant="outline"
                onClick={() => printStatement(selectedCustomer)}
              >
                <Printer size={15} />
                Print Statement
              </Button>

              <Button
                variant="outline"
                onClick={() => openPaymentModal(selectedCustomer)}
                disabled={selectedCustomer.outstanding <= 0}
              >
                <Banknote size={15} />
                Record Collection
              </Button>

              <Button onClick={() => setSelectedCustomer(null)}>
                Close
              </Button>
            </footer>
          </section>
        </div>
      )}

      {modal === "create" && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModal(null);
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-customer-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <h2 id="create-customer-title">Add Customer</h2>
                <p>
                  Create a customer account for sales and receivables
                  tracking.
                </p>
              </div>

              <button
                className={styles.closeButton}
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleCreateCustomer}>
              <div className={styles.modalBody}>
                <div className={styles.formGrid}>
                  <label className={styles.field}>
                    <span>
                      Customer name <b>*</b>
                    </span>

                    <Input
                      value={form.name}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          name: event.target.value,
                        })
                      }
                      placeholder="Enter customer name"
                    />
                  </label>

                  <label className={styles.field}>
                    <span>
                      Phone number <b>*</b>
                    </span>

                    <Input
                      value={form.phone}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          phone: event.target.value,
                        })
                      }
                      placeholder="03XX-XXXXXXX"
                    />
                  </label>

                  <label className={styles.field}>
                    <span>Email address</span>

                    <Input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          email: event.target.value,
                        })
                      }
                      placeholder="customer@example.com"
                    />
                  </label>

                  <label className={styles.field}>
                    <span>Credit limit (PKR)</span>

                    <Input
                      type="number"
                      min="0"
                      value={form.creditLimit}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          creditLimit: event.target.value,
                        })
                      }
                      placeholder="0"
                    />
                  </label>

                  <label
                    className={`${styles.field} ${styles.fullField}`}
                  >
                    <span>Address</span>

                    <Input
                      value={form.address}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          address: event.target.value,
                        })
                      }
                      placeholder="Customer address"
                    />
                  </label>

                  <label
                    className={`${styles.field} ${styles.fullField}`}
                  >
                    <span>Opening balance (PKR)</span>

                    <Input
                      type="number"
                      min="0"
                      value={form.openingBalance}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          openingBalance: event.target.value,
                        })
                      }
                      placeholder="0"
                    />
                  </label>
                </div>

                {formError && (
                  <p className={styles.formError}>{formError}</p>
                )}

                <p className={styles.demoNotice}>
                  Demo mode: this customer is added to temporary local
                  page state only. No server or accounting ledger is
                  updated.
                </p>
              </div>

              <footer className={styles.modalFooter}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </Button>

                <Button type="submit">
                  <Plus size={15} />
                  Save Customer
                </Button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {modal === "payment" && selectedCustomer && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModal(null);
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-payment-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <h2 id="record-payment-title">
                  Record Customer Collection
                </h2>

                <p>
                  Receive a full or partial payment against the
                  outstanding balance.
                </p>
              </div>

              <button
                className={styles.closeButton}
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handlePayment}>
              <div className={styles.modalBody}>
                <div className={styles.paymentCustomer}>
                  <span className={styles.avatar}>
                    {getInitials(selectedCustomer.name)}
                  </span>

                  <span>
                    <strong>{selectedCustomer.name}</strong>
                    <small>{selectedCustomer.phone}</small>
                  </span>

                  <span className={styles.paymentDue}>
                    <small>Outstanding</small>
                    <strong>
                      {formatCurrency(selectedCustomer.outstanding)}
                    </strong>
                  </span>
                </div>

                <div className={styles.formGrid}>
                  <label className={styles.field}>
                    <span>
                      Collection amount (PKR) <b>*</b>
                    </span>

                    <Input
                      type="number"
                      min="0.01"
                      max={selectedCustomer.outstanding}
                      step="0.01"
                      value={paymentAmount}
                      onChange={(event) =>
                        setPaymentAmount(event.target.value)
                      }
                      placeholder="Enter amount"
                    />
                  </label>

                  <label className={styles.field}>
                    <span>Payment method</span>

                    <select
                      className={styles.formControl}
                      value={paymentMethod}
                      onChange={(event) =>
                        setPaymentMethod(
                          event.target.value as
                            | "Cash"
                            | "Bank"
                            | "Card",
                        )
                      }
                    >
                      <option>Cash</option>
                      <option>Bank</option>
                      <option>Card</option>
                    </select>
                  </label>

                  <label
                    className={`${styles.field} ${styles.fullField}`}
                  >
                    <span>Note / reference</span>

                    <Input
                      value={paymentNote}
                      onChange={(event) =>
                        setPaymentNote(event.target.value)
                      }
                      placeholder="Optional payment note"
                    />
                  </label>
                </div>

                {paymentAmount &&
                  Number(paymentAmount) > 0 &&
                  Number(paymentAmount) <=
                    selectedCustomer.outstanding && (
                    <div className={styles.balancePreview}>
                      <span>
                        Remaining balance after collection
                      </span>

                      <strong>
                        {formatCurrency(
                          selectedCustomer.outstanding -
                            Number(paymentAmount),
                        )}
                      </strong>
                    </div>
                  )}

                {formError && (
                  <p className={styles.formError}>{formError}</p>
                )}

                <p className={styles.demoNotice}>
                  Demo mode: collection updates only the local mock
                  customer balance and payment history.
                </p>
              </div>

              <footer className={styles.modalFooter}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </Button>

                <Button type="submit">
                  <Banknote size={15} />
                  Record Collection
                </Button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

