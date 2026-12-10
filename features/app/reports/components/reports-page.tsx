
"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDate } from "@/lib/utils/format-date";

import {
  reportSummary,
  salesTrend,
  topProducts,
  categoryPerformance,
  cashierPerformance,
  inventoryReport,
  customerReceivables,
  supplierPayables,
  cashFlowData,
} from "../mock/mock-reports";

import type { ReportPeriod } from "../types/report.types";
import styles from "./reports.module.css";

type ReportTab =
  | "overview"
  | "inventory"
  | "receivables"
  | "payables"
  | "cashflow";

const PAGE_SIZE = 5;

export function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>("30days");
  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [startDate, setStartDate] = useState("2026-12-01");
  const [endDate, setEndDate] = useState("2026-12-10");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredTrend = useMemo(() => {
    if (period === "today") return salesTrend.slice(-1);
    if (period === "7days") return salesTrend.slice(-7);
    if (period === "30days") return salesTrend;

    return salesTrend.filter((item) => {
      const date = new Date(`2026-${item.date.replace("Dec ", "12-")}`);
      const start = new Date(`${startDate}T00:00:00`);
      const end = new Date(`${endDate}T23:59:59`);

      return date >= start && date <= end;
    });
  }, [period, startDate, endDate]);

  const inventoryAlerts = inventoryReport.filter(
    (item) => item.quantity <= item.minimumStock
  );

  const totalStockValue = inventoryReport.reduce(
    (sum, item) => sum + item.stockValue,
    0
  );

  const totalReceivables = customerReceivables.reduce(
    (sum, item) => sum + item.balance,
    0
  );

  const totalPayables = supplierPayables.reduce(
    (sum, item) => sum + item.balance,
    0
  );

  const totalInflow = cashFlowData.reduce(
    (sum, item) => sum + item.inflow,
    0
  );

  const totalOutflow = cashFlowData.reduce(
    (sum, item) => sum + item.outflow,
    0
  );

  const paginatedProducts = topProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleExport = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    if (activeTab === "overview") {
      headers = ["Product", "SKU", "Quantity Sold", "Revenue", "Profit"];
      rows = topProducts.map((item) => [
        item.name,
        item.sku,
        item.quantitySold,
        item.revenue,
        item.profit,
      ]);
    } else if (activeTab === "inventory") {
      headers = ["Product", "SKU", "Category", "Quantity", "Stock Value"];
      rows = inventoryReport.map((item) => [
        item.name,
        item.sku,
        item.category,
        item.quantity,
        item.stockValue,
      ]);
    } else if (activeTab === "receivables") {
      headers = ["Customer", "Phone", "Outstanding", "Last Transaction"];
      rows = customerReceivables.map((item) => [
        item.name,
        item.phone,
        item.balance,
        item.lastTransaction,
      ]);
    } else if (activeTab === "payables") {
      headers = ["Supplier", "Phone", "Outstanding", "Last Transaction"];
      rows = supplierPayables.map((item) => [
        item.name,
        item.phone,
        item.balance,
        item.lastTransaction,
      ]);
    } else {
      headers = ["Category", "Inflow", "Outflow"];
      rows = cashFlowData.map((item) => [
        item.category,
        item.inflow,
        item.outflow,
      ]);
    }

    const escapeCsv = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `retailos-${activeTab}-report.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const tabs: { id: ReportTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "inventory", label: "Inventory" },
    { id: "receivables", label: "Receivables" },
    { id: "payables", label: "Payables" },
    { id: "cashflow", label: "Cash Flow" },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Reports</h1>
          <p>
            Analyze your business performance and financial position.
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button variant="outline" onClick={handlePrint}>
            Print / PDF
          </Button>
          <Button onClick={handleExport}>
            Export Excel / CSV
          </Button>
        </div>
      </div>

      <section className={styles.filterBar}>
        <div className={styles.periodOptions}>
          {(
            [
              ["today", "Today"],
              ["7days", "7 Days"],
              ["30days", "30 Days"],
              ["custom", "Custom"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              className={`${styles.periodButton} ${
                period === value ? styles.periodActive : ""
              }`}
              onClick={() => {
                setPeriod(value);
                setCurrentPage(1);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {period === "custom" && (
          <div className={styles.dateRange}>
            <Input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <span>to</span>
            <Input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
        )}
      </section>

      <section className={styles.summaryGrid}>
        <SummaryCard
          label="Total Sales"
          value={formatCurrency(reportSummary.totalSales)}
          detail={`${reportSummary.invoiceCount} invoices`}
          icon="↗"
        />
        <SummaryCard
          label="Total Purchases"
          value={formatCurrency(reportSummary.totalPurchases)}
          detail="Stock procurement"
          icon="↓"
        />
        <SummaryCard
          label="Gross Profit"
          value={formatCurrency(reportSummary.grossProfit)}
          detail="Before expenses"
          icon="◈"
        />
        <SummaryCard
          label="Net Profit Estimate"
          value={formatCurrency(reportSummary.netProfit)}
          detail={`${reportSummary.profitMargin}% profit margin`}
          icon="₹"
          positive
        />
      </section>

      <section className={styles.secondaryGrid}>
        <div className={styles.miniCard}>
          <span>Total Expenses</span>
          <strong>{formatCurrency(reportSummary.expenses)}</strong>
        </div>
        <div className={styles.miniCard}>
          <span>Average Sale</span>
          <strong>{formatCurrency(reportSummary.averageSale)}</strong>
        </div>
        <div className={styles.miniCard}>
          <span>Stock Valuation</span>
          <strong>{formatCurrency(totalStockValue)}</strong>
        </div>
        <div className={styles.miniCard}>
          <span>Low Stock Items</span>
          <strong>{inventoryAlerts.length}</strong>
        </div>
      </section>

      <nav className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setCurrentPage(1);
            }}
            className={
              activeTab === tab.id ? styles.activeTab : styles.tab
            }
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <>
          <section className={styles.chartGrid}>
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Sales & Purchases</h2>
                  <p>Business transaction trends</p>
                </div>
                <Badge>PKR</Badge>
              </div>

              <div className={styles.chart}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={filteredTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      name="Sales"
                      stroke="var(--color-primary)"
                      fill="var(--color-primary)"
                      fillOpacity={0.12}
                    />
                    <Area
                      type="monotone"
                      dataKey="purchases"
                      name="Purchases"
                      stroke="var(--color-success)"
                      fill="var(--color-success)"
                      fillOpacity={0.1}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Expenses Trend</h2>
                  <p>Operating expenses over time</p>
                </div>
              </div>

              <div className={styles.chart}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredTrend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                    />
                    <Bar
                      dataKey="expenses"
                      name="Expenses"
                      fill="var(--color-warning)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Best Selling Products</h2>
                <p>Products ranked by sales performance</p>
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Qty Sold</th>
                    <th>Revenue</th>
                    <th>Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedProducts.map((product) => (
                    <tr key={product.id}>
                      <td className={styles.primaryCell}>
                        {product.name}
                      </td>
                      <td>{product.sku}</td>
                      <td>{product.quantitySold}</td>
                      <td>{formatCurrency(product.revenue)}</td>
                      <td className={styles.positiveValue}>
                        {formatCurrency(product.profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              <span>
                Showing {paginatedProducts.length} of {topProducts.length} products
              </span>
              <div className={styles.pagination}>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Previous
                </Button>
                <span>{currentPage} / {Math.max(1, Math.ceil(topProducts.length / PAGE_SIZE))}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    currentPage >= Math.ceil(topProducts.length / PAGE_SIZE)
                  }
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </section>

          <section className={styles.twoColumnGrid}>
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Sales by Category</h2>
                  <p>Category-wise revenue breakdown</p>
                </div>
              </div>

              <div className={styles.categoryList}>
                {categoryPerformance.map((item) => (
                  <div key={item.category} className={styles.categoryItem}>
                    <div className={styles.categoryInfo}>
                      <span>{item.category}</span>
                      <strong>{formatCurrency(item.sales)}</strong>
                    </div>
                    <div className={styles.progressTrack}>
                      <div
                        className={styles.progressBar}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                    <small>{item.percentage}%</small>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Cashier Performance</h2>
                  <p>Sales by employee</p>
                </div>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Cashier</th>
                      <th>Invoices</th>
                      <th>Sales</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cashierPerformance.map((cashier) => (
                      <tr key={cashier.name}>
                        <td className={styles.primaryCell}>{cashier.name}</td>
                        <td>{cashier.invoices}</td>
                        <td>{formatCurrency(cashier.sales)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}

      {activeTab === "inventory" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Inventory Valuation & Alerts</h2>
              <p>
                Total stock value: {formatCurrency(totalStockValue)}
              </p>
            </div>
            <Badge variant="warning">
              {inventoryAlerts.length} Low Stock
            </Badge>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Available</th>
                  <th>Minimum</th>
                  <th>Stock Value</th>
                  <th>Status</th>
                  <th>Expiry</th>
                </tr>
              </thead>
              <tbody>
                {inventoryReport.map((item) => {
                  const lowStock = item.quantity <= item.minimumStock;

                  return (
                    <tr key={item.id}>
                      <td className={styles.primaryCell}>{item.name}</td>
                      <td>{item.sku}</td>
                      <td>{item.category}</td>
                      <td>{item.quantity}</td>
                      <td>{item.minimumStock}</td>
                      <td>{formatCurrency(item.stockValue)}</td>
                      <td>
                        <Badge variant={lowStock ? "warning" : "success"}>
                          {lowStock ? "Low Stock" : "In Stock"}
                        </Badge>
                      </td>
                      <td>
                        {item.expiryDate
                          ? formatDate(item.expiryDate, { dateStyle: "medium" })
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "receivables" && (
        <PartyReport
          title="Customer Receivables"
          description="Outstanding amounts customers owe your business"
          records={customerReceivables}
          total={totalReceivables}
          partyLabel="Customer"
        />
      )}

      {activeTab === "payables" && (
        <PartyReport
          title="Supplier Payables"
          description="Outstanding amounts your business owes suppliers"
          records={supplierPayables}
          total={totalPayables}
          partyLabel="Supplier"
        />
      )}

      {activeTab === "cashflow" && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Cash Flow Report</h2>
              <p>Money entering and leaving the business</p>
            </div>
          </div>

          <div className={styles.cashFlowSummary}>
            <div>
              <span>Total Inflow</span>
              <strong className={styles.positiveValue}>
                {formatCurrency(totalInflow)}
              </strong>
            </div>
            <div>
              <span>Total Outflow</span>
              <strong className={styles.negativeValue}>
                {formatCurrency(totalOutflow)}
              </strong>
            </div>
            <div>
              <span>Net Cash Flow</span>
              <strong>{formatCurrency(totalInflow - totalOutflow)}</strong>
            </div>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Cash Inflow</th>
                  <th>Cash Outflow</th>
                  <th>Net Movement</th>
                </tr>
              </thead>
              <tbody>
                {cashFlowData.map((item) => (
                  <tr key={item.category}>
                    <td className={styles.primaryCell}>{item.category}</td>
                    <td className={styles.positiveValue}>
                      {formatCurrency(item.inflow)}
                    </td>
                    <td className={styles.negativeValue}>
                      {formatCurrency(item.outflow)}
                    </td>
                    <td>
                      {formatCurrency(item.inflow - item.outflow)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  icon,
  positive = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: string;
  positive?: boolean;
}) {
  return (
    <div className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <span>{label}</span>
        <span className={styles.summaryIcon}>{icon}</span>
      </div>
      <strong className={positive ? styles.positiveValue : ""}>
        {value}
      </strong>
      <small>{detail}</small>
    </div>
  );
}

function PartyReport({
  title,
  description,
  records,
  total,
  partyLabel,
}: {
  title: string;
  description: string;
  records: {
    id: string;
    name: string;
    phone: string;
    balance: number;
    lastTransaction: string;
  }[];
  total: number;
  partyLabel: string;
}) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className={styles.balanceTotal}>
          <span>Total Outstanding</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{partyLabel}</th>
              <th>Phone</th>
              <th>Outstanding Balance</th>
              <th>Last Transaction</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td className={styles.primaryCell}>{record.name}</td>
                <td>{record.phone}</td>
                <td className={styles.negativeValue}>
                  {formatCurrency(record.balance)}
                </td>
                <td>
                  {formatDate(record.lastTransaction, {
                    dateStyle: "medium",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

