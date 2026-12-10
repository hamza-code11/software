
"use client";

import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Download,
  Plus,
  RefreshCw,
  Wallet,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/app/shared/pagination/pagination";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import {
  mockCashSession,
  mockCashTransactions,
} from "../mock/mock-cashbook";

import type {
  CashDirection,
  CashSession,
  CashTransaction,
  CashTransactionType,
} from "../types/cashbook.types";

import styles from "./cashbook.module.css";

const PAGE_SIZE = 8;

type ModalType = "movement" | "open-session" | "close-session" | null;

const transactionTypes: CashTransactionType[] = [
  "Cash Deposit",
  "Cash Withdrawal",
  "Cash Adjustment",
];

const getToday = () => new Date().toISOString().slice(0, 10);

function getTransactionDirection(
  type: CashTransactionType,
): CashDirection {
  return type === "Cash Withdrawal" ? "in" : "out";
}

function SummaryCard({
  title,
  value,
  description,
  icon,
  tone,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  tone: string;
}) {
  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <span className={styles.summaryTitle}>{title}</span>
        <span className={`${styles.summaryIcon} ${tone}`}>{icon}</span>
      </div>
      <div className={styles.summaryValue}>{formatCurrency(value)}</div>
      <p className={styles.summaryDescription}>{description}</p>
    </div>
  );
}

function Modal({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description: string;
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
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cashbook-modal-title"
      >
        <div className={styles.modalHeader}>
          <div>
            <h2 id="cashbook-modal-title">{title}</h2>
            <p>{description}</p>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={17} />
          </button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

export function CashbookPage() {
  const [transactions, setTransactions] = useState<CashTransaction[]>(
    mockCashTransactions,
  );
  const [session, setSession] = useState<CashSession>(mockCashSession);
  const [modal, setModal] = useState<ModalType>(null);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [directionFilter, setDirectionFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("Today");
  const [currentPage, setCurrentPage] = useState(1);

  const [movementType, setMovementType] =
    useState<CashTransactionType>("Cash Deposit");
  const [movementAmount, setMovementAmount] = useState("");
  const [movementDescription, setMovementDescription] = useState("");
  const [movementParty, setMovementParty] = useState("");
  const [actualClosing, setActualClosing] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");
  const [formError, setFormError] = useState("");

  const today = getToday();

  const sessionTransactions = useMemo(
  () =>
    transactions.filter(
      (transaction) =>
        new Date(transaction.date) >= new Date(session.openedAt),
    ),
  [transactions, session.openedAt],
);

  const totalCashIn = sessionTransactions
    .filter((transaction) => transaction.direction === "in")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalCashOut = sessionTransactions
    .filter((transaction) => transaction.direction === "out")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const expectedBalance =
    session.openingBalance + totalCashIn - totalCashOut;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch = [
        transaction.reference,
        transaction.description,
        transaction.party,
        transaction.createdBy,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" || transaction.type === typeFilter;

      const matchesDirection =
        directionFilter === "All" ||
        transaction.direction === directionFilter;

      const transactionDate = new Date(transaction.date);
      const now = new Date();

      const matchesDate =
        dateFilter === "All" ||
        (dateFilter === "Today" &&
          transactionDate.toDateString() === now.toDateString()) ||
        (dateFilter === "This Month" &&
          transactionDate.getMonth() === now.getMonth() &&
          transactionDate.getFullYear() === now.getFullYear());

      return (
        matchesSearch &&
        matchesType &&
        matchesDirection &&
        matchesDate
      );
    });
  }, [transactions, search, typeFilter, directionFilter, dateFilter]);

  const totalPages = Math.ceil(filteredTransactions.length / PAGE_SIZE);

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setDirectionFilter("All");
    setDateFilter("Today");
    setCurrentPage(1);
  };

  const openModal = (type: ModalType) => {
    setFormError("");
    setModal(type);
  };

  const closeModal = () => {
    setModal(null);
    setFormError("");
    setMovementAmount("");
    setMovementDescription("");
    setMovementParty("");
    setActualClosing("");
    setOpeningBalance("");
  };

  const addMovement = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amount = Number(movementAmount);

    if (!session || session.status !== "Open") {
      setFormError("Open a cash session before recording a movement.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter a valid amount greater than zero.");
      return;
    }

    if (!movementDescription.trim()) {
      setFormError("Please enter a reason or description.");
      return;
    }

    const direction = getTransactionDirection(movementType);

    const newTransaction: CashTransaction = {
      id: `CT-${Date.now()}`,
      reference: `MAN-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      type: movementType,
      direction,
      description: movementDescription.trim(),
      party: movementParty.trim() || "Manual Entry",
      amount,
      createdBy: "Current User",
    };

    setTransactions((previous) => [newTransaction, ...previous]);
    setCurrentPage(1);
    closeModal();
  };

  const startSession = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amount = Number(openingBalance);

    if (!Number.isFinite(amount) || amount < 0) {
      setFormError("Enter a valid opening cash balance.");
      return;
    }

    if (session.status === "Open") {
      setFormError("A cash session is already open.");
      return;
    }

    setSession({
      id: `CS-${Date.now()}`,
      openedAt: new Date().toISOString(),
      openedBy: "Current User",
      openingBalance: amount,
      status: "Open",
    });

    closeModal();
  };

  const closeSession = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const actual = Number(actualClosing);

    if (!Number.isFinite(actual) || actual < 0) {
      setFormError("Enter a valid counted cash amount.");
      return;
    }

    if (session.status !== "Open") {
      setFormError("There is no open cash session to close.");
      return;
    }

    setSession((previous) => ({
      ...previous,
      status: "Closed",
      closedAt: new Date().toISOString(),
      actualClosingBalance: actual,
      expectedClosingBalance: expectedBalance,
      difference: actual - expectedBalance,
    }));

    closeModal();
  };

  const exportCSV = () => {
    const headers = [
      "Reference",
      "Date",
      "Type",
      "Direction",
      "Description",
      "Party",
      "Amount",
      "Created By",
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction.reference,
      transaction.date,
      transaction.type,
      transaction.direction,
      transaction.description,
      transaction.party,
      transaction.amount,
      transaction.createdBy,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `cashbook-${today}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleFilterChange = (
    setter: (value: string) => void,
    value: string,
  ) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <div className={styles.breadcrumb}>Finance / Cashbook</div>
          <h1>Cashbook</h1>
          <p>Monitor cash movement and reconcile your daily cash register.</p>
        </div>

        <div className={styles.headerActions}>
          <Button
            type="button"
            variant="outline"
            onClick={exportCSV}
          >
            <Download size={16} />
            Export CSV
          </Button>

          {session.status === "Open" ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => openModal("close-session")}
              >
                <RefreshCw size={16} />
                Close Session
              </Button>
              <Button
                type="button"
                onClick={() => openModal("movement")}
              >
                <Plus size={16} />
                Cash Movement
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={() => openModal("open-session")}
            >
              <Plus size={16} />
              Open Cash Session
            </Button>
          )}
        </div>
      </div>

      <section className={styles.sessionBanner}>
        <div className={styles.sessionInfo}>
          <div className={styles.sessionIcon}>
            <Wallet size={20} />
          </div>
          <div>
            <div className={styles.sessionTitle}>
              Cash Register Session
              <Badge
                className={
                  session.status === "Open"
                    ? styles.openBadge
                    : styles.closedBadge
                }
              >
                {session.status}
              </Badge>
            </div>
            <p>
              {session.status === "Open"
                ? `Opened by ${session.openedBy} · ${formatDate(session.openedAt)}`
                : `Last session closed · ${session.closedAt ? formatDate(session.closedAt) : "—"}`}
            </p>
          </div>
        </div>

        <div className={styles.sessionMeta}>
          <div>
            <span>Session ID</span>
            <strong>{session.id}</strong>
          </div>
          <div>
            <span>Opening Cash</span>
            <strong>{formatCurrency(session.openingBalance)}</strong>
          </div>
        </div>
      </section>

      <section className={styles.summaryGrid}>
        <SummaryCard
          title="Opening Cash"
          value={session.openingBalance}
          description="Cash available at session start"
          icon={<Wallet size={18} />}
          tone={styles.green}
        />
        <SummaryCard
          title="Total Cash In"
          value={totalCashIn}
          description="Sales, collections and withdrawals"
          icon={<ArrowDownLeft size={18} />}
          tone={styles.sage}
        />
        <SummaryCard
          title="Total Cash Out"
          value={totalCashOut}
          description="Expenses, supplier payments and deposits"
          icon={<ArrowUpRight size={18} />}
          tone={styles.amber}
        />
        <SummaryCard
          title="Expected Cash"
          value={expectedBalance}
          description="Opening cash + cash in − cash out"
          icon={<Banknote size={18} />}
          tone={styles.teal}
        />
      </section>

      <section className={styles.reconciliationCard}>
        <div>
          <h2>Cash Reconciliation</h2>
          <p>
            Compare the expected cash balance with the physical cash in your
            register.
          </p>
        </div>

        <div className={styles.reconciliationValues}>
          <div>
            <span>Expected Closing</span>
            <strong>{formatCurrency(expectedBalance)}</strong>
          </div>

          {session.status === "Closed" ? (
            <>
              <div>
                <span>Actual Closing</span>
                <strong>
                  {formatCurrency(session.actualClosingBalance ?? 0)}
                </strong>
              </div>
              <div>
                <span>Difference</span>
                <strong
                  className={
                    (session.difference ?? 0) === 0
                      ? styles.positive
                      : styles.negative
                  }
                >
                  {formatCurrency(session.difference ?? 0)}
                </strong>
              </div>
            </>
          ) : (
            <div className={styles.reconciliationHint}>
              Actual cash is recorded when the session is closed.
            </div>
          )}
        </div>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2>Cash Transactions</h2>
            <p>Track all cash entering and leaving your business.</p>
          </div>
          <span className={styles.recordCount}>
            {filteredTransactions.length} records
          </span>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search reference, party or description..."
            />
          </div>

          <select
            className={styles.filterSelect}
            value={dateFilter}
            onChange={(event) =>
              handleFilterChange(setDateFilter, event.target.value)
            }
          >
            <option value="Today">Today</option>
            <option value="This Month">This Month</option>
            <option value="All">All Dates</option>
          </select>

          <select
            className={styles.filterSelect}
            value={typeFilter}
            onChange={(event) =>
              handleFilterChange(setTypeFilter, event.target.value)
            }
          >
            <option value="All">All Types</option>
            <option value="Cash Sale">Cash Sale</option>
            <option value="Customer Collection">Customer Collection</option>
            <option value="Supplier Payment">Supplier Payment</option>
            <option value="Expense">Expense</option>
            <option value="Cash Deposit">Cash Deposit</option>
            <option value="Cash Withdrawal">Cash Withdrawal</option>
            <option value="Cash Adjustment">Cash Adjustment</option>
          </select>

          <select
            className={styles.filterSelect}
            value={directionFilter}
            onChange={(event) =>
              handleFilterChange(setDirectionFilter, event.target.value)
            }
          >
            <option value="All">All Movements</option>
            <option value="in">Cash In</option>
            <option value="out">Cash Out</option>
          </select>

          <Button type="button" variant="outline" onClick={resetFilters}>
            Reset
          </Button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Date & Time</th>
                <th>Transaction</th>
                <th>Party / Description</th>
                <th>Created By</th>
                <th>Cash In</th>
                <th>Cash Out</th>
              </tr>
            </thead>

            <tbody>
              {paginatedTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <strong className={styles.reference}>
                      {transaction.reference}
                    </strong>
                  </td>
                  <td className={styles.dateCell}>
                    {formatDate(transaction.date)}
                  </td>
                  <td>
                    <Badge
                      className={
                        transaction.direction === "in"
                          ? styles.inBadge
                          : styles.outBadge
                      }
                    >
                      {transaction.type}
                    </Badge>
                  </td>
                  <td>
                    <div className={styles.descriptionCell}>
                      <strong>{transaction.party}</strong>
                      <span>{transaction.description}</span>
                    </div>
                  </td>
                  <td>{transaction.createdBy}</td>
                  <td className={styles.inAmount}>
                    {transaction.direction === "in"
                      ? formatCurrency(transaction.amount)
                      : "—"}
                  </td>
                  <td className={styles.outAmount}>
                    {transaction.direction === "out"
                      ? formatCurrency(transaction.amount)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginatedTransactions.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <Wallet size={22} />
              </div>
              <strong>No cash transactions found</strong>
              <p>Try changing your search or filter criteria.</p>
              <Button type="button" variant="outline" onClick={resetFilters}>
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {filteredTransactions.length > 0 && (
          <div className={styles.paginationWrapper}>
            <Pagination
              currentPage={currentPage}
              totalItems={filteredTransactions.length}
              pageSize={PAGE_SIZE}
              onPageChange={(page) =>
                setCurrentPage(
                  Math.min(Math.max(page, 1), Math.max(totalPages, 1)),
                )
              }
            />
          </div>
        )}
      </section>

      {modal === "movement" && (
        <Modal
          title="Record Cash Movement"
          description="Record a manual cash deposit, withdrawal or adjustment."
          onClose={closeModal}
        >
          <form className={styles.form} onSubmit={addMovement}>
            <div className={styles.field}>
              <label htmlFor="movementType">Movement Type *</label>
              <select
                id="movementType"
                value={movementType}
                onChange={(event) =>
                  setMovementType(
                    event.target.value as CashTransactionType,
                  )
                }
              >
                {transactionTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <small>
                {movementType === "Cash Withdrawal"
                  ? "Cash withdrawn from bank increases register cash."
                  : "This movement will reduce register cash."}
              </small>
            </div>

            <div className={styles.field}>
              <label htmlFor="movementAmount">Amount (PKR) *</label>
              <Input
                id="movementAmount"
                type="number"
                min="0.01"
                step="0.01"
                value={movementAmount}
                onChange={(event) => setMovementAmount(event.target.value)}
                placeholder="Enter amount"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="movementParty">Party / Account</label>
              <Input
                id="movementParty"
                value={movementParty}
                onChange={(event) => setMovementParty(event.target.value)}
                placeholder="e.g. Business Bank Account"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="movementDescription">Reason / Description *</label>
              <textarea
                id="movementDescription"
                rows={3}
                value={movementDescription}
                onChange={(event) =>
                  setMovementDescription(event.target.value)
                }
                placeholder="Explain why this movement is being recorded..."
                required
              />
            </div>

            {formError && (
              <p className={styles.formError}>{formError}</p>
            )}

            <div className={styles.modalFooter}>
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">Save Movement</Button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "open-session" && (
        <Modal
          title="Open Cash Session"
          description="Enter the physical cash available at the start of this session."
          onClose={closeModal}
        >
          <form className={styles.form} onSubmit={startSession}>
            <div className={styles.field}>
              <label htmlFor="openingBalance">Opening Cash (PKR) *</label>
              <Input
                id="openingBalance"
                type="number"
                min="0"
                step="0.01"
                value={openingBalance}
                onChange={(event) => setOpeningBalance(event.target.value)}
                placeholder="Enter opening cash"
                required
              />
            </div>

            {formError && (
              <p className={styles.formError}>{formError}</p>
            )}

            <div className={styles.modalFooter}>
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">Start Session</Button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "close-session" && (
        <Modal
          title="Close Cash Session"
          description="Count the physical cash and compare it with the expected balance."
          onClose={closeModal}
        >
          <form className={styles.form} onSubmit={closeSession}>
            <div className={styles.closingSummary}>
              <div>
                <span>Expected Cash</span>
                <strong>{formatCurrency(expectedBalance)}</strong>
              </div>
              <div>
                <span>Total Cash In</span>
                <strong className={styles.positive}>
                  {formatCurrency(totalCashIn)}
                </strong>
              </div>
              <div>
                <span>Total Cash Out</span>
                <strong className={styles.negative}>
                  {formatCurrency(totalCashOut)}
                </strong>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="actualClosing">Actual Counted Cash (PKR) *</label>
              <Input
                id="actualClosing"
                type="number"
                min="0"
                step="0.01"
                value={actualClosing}
                onChange={(event) => setActualClosing(event.target.value)}
                placeholder="Enter physical cash count"
                required
              />
            </div>

            {actualClosing !== "" &&
              Number.isFinite(Number(actualClosing)) &&
              Number(actualClosing) >= 0 && (
                <div className={styles.differencePreview}>
                  <span>Difference</span>
                  <strong
                    className={
                      Number(actualClosing) - expectedBalance === 0
                        ? styles.positive
                        : styles.negative
                    }
                  >
                    {formatCurrency(
                      Number(actualClosing) - expectedBalance,
                    )}
                  </strong>
                </div>
              )}

            {formError && (
              <p className={styles.formError}>{formError}</p>
            )}

            <div className={styles.modalFooter}>
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">Confirm Closing</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

