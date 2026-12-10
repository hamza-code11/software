
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  ReceiptText,
  Wallet,
  CalendarDays,
  TrendingDown,
  X,
  Eye,
  Paperclip,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import { mockExpenses, expenseCategories } from "../mock/mock-expenses";
import type {
  Expense,
  ExpenseCategory,
  ExpenseFormValues,
  ExpensePaymentMethod,
} from "../types/expense.types";

import styles from "./expenses.module.css";

const PAGE_SIZE = 8;

const initialForm: ExpenseFormValues = {
  title: "",
  category: "Other",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: "Cash",
  note: "",
  attachmentName: "",
};

type DatePreset = "All" | "Today" | "This Month";

export function ExpensesPage() {
  const [expenses, setExpenses] = useState(mockExpenses);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [datePreset, setDatePreset] = useState<DatePreset>("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");

  const filteredExpenses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = today.slice(0, 7);

    return expenses.filter((expense) => {
      const matchesSearch =
        !query ||
        expense.title.toLowerCase().includes(query) ||
        expense.reference.toLowerCase().includes(query) ||
        expense.category.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" || expense.category === categoryFilter;

      const matchesPayment =
        paymentFilter === "All" || expense.paymentMethod === paymentFilter;

      const matchesPreset =
        datePreset === "All" ||
        (datePreset === "Today" && expense.date === today) ||
        (datePreset === "This Month" && expense.date.startsWith(currentMonth));

      const matchesFrom = !dateFrom || expense.date >= dateFrom;
      const matchesTo = !dateTo || expense.date <= dateTo;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPayment &&
        matchesPreset &&
        matchesFrom &&
        matchesTo
      );
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [
    expenses,
    search,
    categoryFilter,
    paymentFilter,
    datePreset,
    dateFrom,
    dateTo,
  ]);

  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const summary = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = today.slice(0, 7);

    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const monthly = expenses
      .filter((expense) => expense.date.startsWith(currentMonth))
      .reduce((sum, expense) => sum + expense.amount, 0);
    const todayTotal = expenses
      .filter((expense) => expense.date === today)
      .reduce((sum, expense) => sum + expense.amount, 0);

    const categoryTotals = expenses.reduce<Record<string, number>>(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
      },
      {}
    );

    const highestCategory = Object.entries(categoryTotals).sort(
      (a, b) => b[1] - a[1]
    )[0];

    return {
      total,
      monthly,
      today: todayTotal,
      highestCategory: highestCategory?.[0] || "—",
    };
  }, [expenses]);

  const handleAddExpense = () => {
    setFormError("");

    const amount = Number(form.amount);

    if (!form.title.trim()) {
      setFormError("Expense title is required.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter a valid expense amount greater than zero.");
      return;
    }

    if (!form.date) {
      setFormError("Please select an expense date.");
      return;
    }

    const id = `EXP-${Date.now().toString().slice(-7)}`;

    const newExpense: Expense = {
      id,
      reference: `EX-${Date.now().toString().slice(-7)}`,
      title: form.title.trim(),
      category: form.category,
      amount,
      date: form.date,
      paymentMethod: form.paymentMethod,
      note: form.note.trim() || undefined,
      attachmentName: form.attachmentName || undefined,
      createdAt: new Date().toISOString(),
    };

    setExpenses((current) => [newExpense, ...current]);
    setForm(initialForm);
    setShowForm(false);
    setCurrentPage(1);
  };

  const exportCSV = () => {
    const rows = [
      ["Reference", "Title", "Category", "Date", "Payment Method", "Amount", "Note"],
      ...filteredExpenses.map((expense) => [
        expense.reference,
        expense.title,
        expense.category,
        expense.date,
        expense.paymentMethod,
        expense.amount,
        expense.note || "",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "retailos-expenses.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const updateForm = <K extends keyof ExpenseFormValues>(
    key: K,
    value: ExpenseFormValues[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setPaymentFilter("All");
    setDatePreset("All");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
  };

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>Dashboard / Expenses</div>
          <h1>Expenses</h1>
          <p>Record and monitor your day-to-day business operating costs.</p>
        </div>

        <div className={styles.headerActions}>
          <Button variant="outline" onClick={exportCSV}>
            <Download size={16} />
            Export CSV
          </Button>
          <Button
            onClick={() => {
              setForm(initialForm);
              setFormError("");
              setShowForm(true);
            }}
          >
            <Plus size={16} />
            Add Expense
          </Button>
        </div>
      </header>

      <section className={styles.summaryGrid}>
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.total)}
          description="All recorded expenses"
          icon={<ReceiptText size={18} />}
          tone="green"
        />
        <SummaryCard
          title="This Month"
          value={formatCurrency(summary.monthly)}
          description="Expenses recorded this month"
          icon={<CalendarDays size={18} />}
          tone="sage"
        />
        <SummaryCard
          title="Today's Expenses"
          value={formatCurrency(summary.today)}
          description="Expenses recorded today"
          icon={<Wallet size={18} />}
          tone="amber"
        />
        <SummaryCard
          title="Highest Expense Category"
          value={summary.highestCategory}
          description="Based on recorded expense amount"
          icon={<TrendingDown size={18} />}
          tone="teal"
        />
      </section>

      <section className={styles.contentCard}>
        <div className={styles.tableToolbar}>
          <div>
            <h2>Expense Records</h2>
            <p>{filteredExpenses.length} records found</p>
          </div>

          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <Search size={16} />
              <Input
                placeholder="Search expense or reference..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <select
              className={styles.filterSelect}
              value={categoryFilter}
              aria-label="Filter by category"
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Categories</option>
              {expenseCategories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              className={styles.filterSelect}
              value={paymentFilter}
              aria-label="Filter by payment method"
              onChange={(event) => {
                setPaymentFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All Methods</option>
              <option value="Cash">Cash</option>
              <option value="Bank">Bank</option>
              <option value="Card">Card</option>
            </select>
          </div>
        </div>

        <div className={styles.dateFilters}>
          <div className={styles.datePresets}>
            {(["All", "Today", "This Month"] as DatePreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                className={datePreset === preset ? styles.activePreset : ""}
                onClick={() => {
                  setDatePreset(preset);
                  setCurrentPage(1);
                }}
              >
                {preset === "All" ? "All Time" : preset}
              </button>
            ))}
          </div>

          <div className={styles.dateRange}>
            <label>
              <span>From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => {
                  setDateFrom(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </label>
            <label>
              <span>To</span>
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) => {
                  setDateTo(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </label>
          </div>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Expense Details</th>
                <th>Category</th>
                <th>Date</th>
                <th>Payment Method</th>
                <th>Amount</th>
                <th className={styles.actionsHeading}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedExpenses.map((expense) => (
                <tr key={expense.id}>
                  <td>
                    <strong className={styles.referenceText}>
                      {expense.reference}
                    </strong>
                  </td>
                  <td>
                    <div className={styles.expenseDetails}>
                      <strong>{expense.title}</strong>
                      {expense.note && <small>{expense.note}</small>}
                    </div>
                  </td>
                  <td>
                    <Badge className={styles.categoryBadge}>
                      {expense.category}
                    </Badge>
                  </td>
                  <td>{formatDate(expense.date, { dateStyle: "medium" })}</td>
                  <td>{expense.paymentMethod}</td>
                  <td>
                    <strong className={styles.amount}>
                      {formatCurrency(expense.amount)}
                    </strong>
                  </td>
                  <td>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        className={styles.iconButton}
                        title="View expense"
                        aria-label={`View ${expense.reference}`}
                        onClick={() => setSelectedExpense(expense)}
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedExpenses.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className={styles.emptyState}>
                      <ReceiptText size={28} />
                      <strong>No expenses found</strong>
                      <span>Try adjusting your filters or add a new expense.</span>
                      <Button variant="outline" onClick={clearFilters}>
                        Clear Filters
                      </Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredExpenses.length > 0 && (
          <div className={styles.tableFooter}>
            <span>
              Showing {Math.min((currentPage - 1) * PAGE_SIZE + 1, filteredExpenses.length)}
              {"–"}
              {Math.min(currentPage * PAGE_SIZE, filteredExpenses.length)}
              {" "}of {filteredExpenses.length}
            </span>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredExpenses.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) =>
                setCurrentPage(
                  Math.min(
                    Math.max(page, 1),
                    Math.ceil(filteredExpenses.length / PAGE_SIZE)
                  )
                )
              }
            />
          </div>
        )}
      </section>

      {showForm && (
        <Modal
          title="Add New Expense"
          subtitle="Record an operating expense for your business."
          onClose={() => setShowForm(false)}
        >
          <div className={styles.formGrid}>
            <FormField label="Expense Title *" full>
              <Input
                placeholder="e.g. Monthly shop rent"
                value={form.title}
                onChange={(event) => updateForm("title", event.target.value)}
              />
            </FormField>

            <FormField label="Category *">
              <select
                className={styles.formSelect}
                value={form.category}
                onChange={(event) =>
                  updateForm("category", event.target.value as ExpenseCategory)
                }
              >
                {expenseCategories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Amount (PKR) *">
              <Input
                inputMode="decimal"
                placeholder="Enter amount"
                value={form.amount}
                onChange={(event) => updateForm("amount", event.target.value)}
              />
            </FormField>

            <FormField label="Expense Date *">
              <input
                className={styles.nativeInput}
                type="date"
                value={form.date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(event) => updateForm("date", event.target.value)}
              />
            </FormField>

            <FormField label="Payment Method *">
              <select
                className={styles.formSelect}
                value={form.paymentMethod}
                onChange={(event) =>
                  updateForm("paymentMethod", event.target.value as ExpensePaymentMethod)
                }
              >
                <option value="Cash">Cash</option>
                <option value="Bank">Bank Transfer</option>
                <option value="Card">Card</option>
              </select>
            </FormField>

            <FormField label="Note" full>
              <textarea
                className={styles.textarea}
                rows={3}
                placeholder="Add any additional details..."
                value={form.note}
                onChange={(event) => updateForm("note", event.target.value)}
              />
            </FormField>

            <FormField label="Attachment (Optional)" full>
              <label className={styles.attachmentInput}>
                <Paperclip size={16} />
                <span>
                  {form.attachmentName || "Choose receipt or bill"}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(event) =>
                    updateForm(
                      "attachmentName",
                      event.target.files?.[0]?.name || ""
                    )
                  }
                />
              </label>
              <small className={styles.fieldHint}>
                Demo only: file name is displayed; the file is not uploaded or stored.
              </small>
            </FormField>
          </div>

          {formError && <div className={styles.formError}>{formError}</div>}

          <div className={styles.modalFooter}>
            <Button variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddExpense}>
              Save Expense
            </Button>
          </div>
        </Modal>
      )}

      {selectedExpense && (
        <Modal
          title="Expense Details"
          subtitle={`${selectedExpense.reference} · ${selectedExpense.title}`}
          onClose={() => setSelectedExpense(null)}
        >
          <div className={styles.detailAmount}>
            <span>Expense Amount</span>
            <strong>{formatCurrency(selectedExpense.amount)}</strong>
          </div>

          <div className={styles.detailGrid}>
            <InfoItem label="Reference" value={selectedExpense.reference} />
            <InfoItem label="Expense Title" value={selectedExpense.title} />
            <InfoItem label="Category" value={selectedExpense.category} />
            <InfoItem label="Date" value={formatDate(selectedExpense.date, { dateStyle: "medium" })} />
            <InfoItem label="Payment Method" value={selectedExpense.paymentMethod} />
            <InfoItem label="Created At" value={formatDate(selectedExpense.createdAt)} />
            <InfoItem label="Note" value={selectedExpense.note || "—"} />
            <InfoItem label="Attachment" value={selectedExpense.attachmentName || "No attachment"} />
          </div>

          <div className={styles.modalFooter}>
            <Button variant="outline" onClick={() => setSelectedExpense(null)}>
              Close
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
  tone,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <span className={styles.summaryTitle}>{title}</span>
        <div className={`${styles.summaryIcon} ${styles[tone]}`}>
          {icon}
        </div>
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
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={styles.modalOverlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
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
      </div>
    </div>
  );
}

function FormField({
  label,
  children,
  full = false,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`${styles.formField} ${full ? styles.fullField : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.infoItem}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

