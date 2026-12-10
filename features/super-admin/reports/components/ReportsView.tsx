
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Building2,
  CalendarDays,
  Download,
  RefreshCw,
  TrendingUp,
  Wallet,
  Clock3,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/app/shared/PageHeader";
import { Pagination } from "@/components/ui/pagination/pagination";

import {
  businessTrendData,
  revenueTrendData,
  subscriptionDistribution,
  renewalRecords,
  reportSummary,
} from "../mock/reports-data";

import type {
  ReportDateRange,
  ReportPlan,
  RenewalRecord,
} from "../types/report";

import styles from "./ReportsView.module.css";

const PAGE_SIZE = 6;

const PLAN_COLORS: Record<string, string> = {
  Starter: "#A3B18A",
  Growth: "#588157",
  Enterprise: "#344E41",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatShortDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
  }).format(new Date(`${date}T00:00:00`));

const formatFullDate = (date: string) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

function getStartDate(range: ReportDateRange): Date {
  const today = new Date("2026-12-11T12:00:00");

  switch (range) {
    case "7d":
      today.setDate(today.getDate() - 6);
      break;
    case "30d":
      today.setDate(today.getDate() - 29);
      break;
    case "90d":
      today.setDate(today.getDate() - 89);
      break;
    case "12m":
      today.setMonth(today.getMonth() - 11);
      today.setDate(1);
      break;
  }

  today.setHours(0, 0, 0, 0);
  return today;
}

function getRangeLabel(range: ReportDateRange) {
  const labels: Record<ReportDateRange, string> = {
    "7d": "Last 7 days",
    "30d": "Last 30 days",
    "90d": "Last 90 days",
    "12m": "Last 12 months",
  };

  return labels[range];
}

function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

export function ReportsView() {
  const [dateRange, setDateRange] = useState<ReportDateRange>("30d");
  const [selectedPlan, setSelectedPlan] = useState<ReportPlan>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const startDate = getStartDate(dateRange);

  const filteredBusinessTrend = useMemo(
    () =>
      businessTrendData.filter(
        (item) => new Date(`${item.date}T00:00:00`) >= startDate
      ),
    [startDate]
  );

  const filteredRevenueTrend = useMemo(
    () =>
      revenueTrendData.filter(
        (item) => new Date(`${item.date}T00:00:00`) >= startDate
      ),
    [startDate]
  );

  const filteredDistribution = useMemo(() => {
    if (selectedPlan === "all") return subscriptionDistribution;

    return subscriptionDistribution.filter(
      (item) => item.plan.toLowerCase() === selectedPlan
    );
  }, [selectedPlan]);

  const filteredRenewals = useMemo(() => {
    return renewalRecords.filter((record) => {
      const matchesPlan =
        selectedPlan === "all" ||
        record.plan.toLowerCase() === selectedPlan;

      const matchesDate =
        new Date(`${record.renewalDate}T00:00:00`) >= startDate;

      return matchesPlan && matchesDate;
    });
  }, [selectedPlan, startDate]);

  const paginatedRenewals = filteredRenewals.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const totalSubscriptions = filteredDistribution.reduce(
    (total, item) => total + item.subscriptions,
    0
  );

  const filteredPlanRevenue = filteredDistribution.reduce(
    (total, item) => total + item.revenue,
    0
  );

  const visibleRevenue = filteredRevenueTrend.reduce(
    (total, item) => total + item.revenue,
    0
  );

  const latestActiveBusinesses =
    filteredBusinessTrend.at(-1)?.activeBusinesses ?? 0;

  const handleExport = () => {
    const rows: (string | number)[][] = [
      ["Report", "RetailOS Platform Analytics"],
      ["Date Range", getRangeLabel(dateRange)],
      ["Plan Filter", selectedPlan],
      [],
      ["Business Trend"],
      ["Date", "New Registrations", "Active Businesses"],
      ...filteredBusinessTrend.map((item) => [
        item.date,
        item.registrations,
        item.activeBusinesses,
      ]),
      [],
      ["Revenue Trend"],
      ["Date", "Collected Revenue (PKR)"],
      ...filteredRevenueTrend.map((item) => [
        item.date,
        item.revenue,
      ]),
      [],
      ["Subscription Distribution"],
      ["Plan", "Subscriptions", "Revenue (PKR)"],
      ...filteredDistribution.map((item) => [
        item.plan,
        item.subscriptions,
        item.revenue,
      ]),
      [],
      ["Renewal Records"],
      ["Subscription ID", "Business", "Plan", "Date", "Amount", "Status"],
      ...filteredRenewals.map((item) => [
        item.id,
        item.businessName,
        item.plan,
        item.renewalDate,
        item.amount,
        item.status,
      ]),
    ];

    downloadCSV("retailos-platform-report.csv", rows);
  };

  const handleReset = () => {
    setDateRange("30d");
    setSelectedPlan("all");
    setCurrentPage(1);
  };

  const getRenewalStatus = (status: RenewalRecord["status"]) => {
    switch (status) {
      case "upcoming":
        return styles.upcomingStatus;
      case "expired":
        return styles.expiredStatus;
      case "cancelled":
        return styles.cancelledStatus;
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeading}>
        <PageHeader
          title="Reports & Analytics"
          description="Monitor platform growth, subscription performance and revenue trends."
        />

        <button
          type="button"
          className={styles.exportButton}
          onClick={handleExport}
        >
          <Download size={16} />
          Export Report
        </button>
      </div>

      {/* Global filters */}
      <section className={styles.filterPanel}>
        <div className={styles.filterHeading}>
          <div className={styles.filterTitle}>
            <CalendarDays size={17} />
            <strong>Report Filters</strong>
          </div>

          <button
            type="button"
            className={styles.resetButton}
            onClick={handleReset}
          >
            <RefreshCw size={13} />
            Reset
          </button>
        </div>

        <div className={styles.filterControls}>
          <label className={styles.filterField}>
            <span>Date Range</span>
            <select
              value={dateRange}
              onChange={(event) => {
                setDateRange(event.target.value as ReportDateRange);
                setCurrentPage(1);
              }}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="12m">Last 12 months</option>
            </select>
          </label>

          <label className={styles.filterField}>
            <span>Subscription Plan</span>
            <select
              value={selectedPlan}
              onChange={(event) => {
                setSelectedPlan(event.target.value as ReportPlan);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Plans</option>
              <option value="starter">Starter</option>
              <option value="growth">Growth</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </label>

          <div className={styles.filterNote}>
            <Activity size={15} />
            <span>
              Date range applies to trends. Plan filter applies to
              subscription and renewal reports.
            </span>
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section className={styles.statsGrid}>
        <StatCard
          icon={<Building2 size={20} />}
          label="Total Registrations"
          value={reportSummary.totalRegistrations.toLocaleString("en-PK")}
          hint="Registered platform businesses"
          variant="green"
        />

        <StatCard
          icon={<Activity size={20} />}
          label="Active Businesses"
          value={latestActiveBusinesses.toLocaleString("en-PK")}
          hint="Latest available trend figure"
          variant="blue"
        />

        <StatCard
          icon={<Wallet size={20} />}
          label="Revenue Collected"
          value={formatCurrency(visibleRevenue)}
          hint={getRangeLabel(dateRange)}
          variant="purple"
        />

        <StatCard
          icon={<TrendingUp size={20} />}
          label="Subscription Churn"
          value={`${reportSummary.churnRate}%`}
          hint="Platform churn rate (mock)"
          variant="amber"
        />
      </section>

      {/* Business trends */}
      <section className={styles.chartGrid}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2>Business Growth</h2>
              <p>New registrations over time</p>
            </div>
            <span className={styles.chartIcon}>
              <Building2 size={17} />
            </span>
          </div>

          <div className={styles.chartLegend}>
            <span>
              <i className={styles.registrationDot} />
              New Registrations
            </span>
          </div>

          <div className={styles.chartArea}>
            {filteredBusinessTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={filteredBusinessTrend}
                  margin={{ top: 10, right: 8, left: -15, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="registrationGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#588157"
                        stopOpacity={0.24}
                      />
                      <stop
                        offset="95%"
                        stopColor="#588157"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="var(--color-border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatShortDate}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    labelFormatter={(value) => formatFullDate(String(value))}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="New Registrations"
                    stroke="#588157"
                    strokeWidth={2}
                    fill="url(#registrationGradient)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2>Active Businesses</h2>
              <p>Active business account trend</p>
            </div>
            <span className={styles.chartIcon}>
              <Activity size={17} />
            </span>
          </div>

          <div className={styles.chartLegend}>
            <span>
              <i className={styles.activeDot} />
              Active Businesses
            </span>
          </div>

          <div className={styles.chartArea}>
            {filteredBusinessTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={filteredBusinessTrend}
                  margin={{ top: 10, right: 8, left: -15, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="activeGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#A3B18A"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="#A3B18A"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="var(--color-border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatShortDate}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    labelFormatter={(value) => formatFullDate(String(value))}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="activeBusinesses"
                    name="Active Businesses"
                    stroke="#A3B18A"
                    strokeWidth={2}
                    fill="url(#activeGradient)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </div>
        </div>
      </section>

      {/* Revenue and subscription mix */}
      <section className={styles.chartGrid}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2>Revenue Collected</h2>
              <p>Successful subscription payments in PKR</p>
            </div>
            <span className={styles.chartIcon}>
              <Wallet size={17} />
            </span>
          </div>

          <div className={styles.revenueTotal}>
            <strong>{formatCurrency(visibleRevenue)}</strong>
            <span>{getRangeLabel(dateRange)}</span>
          </div>

          <div className={styles.chartArea}>
            {filteredRevenueTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={filteredRevenueTrend}
                  margin={{ top: 10, right: 8, left: 5, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#344E41"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="#344E41"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="var(--color-border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatShortDate}
                    tick={{ fill: "var(--color-text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={24}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      value >= 1000 ? `${value / 1000}k` : value
                    }
                    tick={{ fill: "var(--color-text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    labelFormatter={(value) => formatFullDate(String(value))}
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Revenue",
                    ]}
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#344E41"
                    strokeWidth={2}
                    fill="url(#revenueGradient)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState />
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h2>Subscription Mix</h2>
              <p>Plan adoption across businesses</p>
            </div>
            <span className={styles.chartIcon}>
              <TrendingUp size={17} />
            </span>
          </div>

          <div className={styles.subscriptionSummary}>
            <strong>{totalSubscriptions}</strong>
            <span>Subscriptions</span>
          </div>

          {filteredDistribution.length > 0 ? (
            <div className={styles.subscriptionChart}>
              <div className={styles.donutChart}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={filteredDistribution}
                      dataKey="subscriptions"
                      nameKey="plan"
                      cx="50%"
                      cy="50%"
                      innerRadius="65%"
                      outerRadius="90%"
                      paddingAngle={3}
                      stroke="none"
                    >
                      {filteredDistribution.map((item) => (
                        <Cell
                          key={item.plan}
                          fill={PLAN_COLORS[item.plan]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [
                        value,
                        String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className={styles.planLegend}>
                {filteredDistribution.map((item) => (
                  <div className={styles.planLegendItem} key={item.plan}>
                    <span
                      className={styles.planColor}
                      style={{ backgroundColor: PLAN_COLORS[item.plan] }}
                    />
                    <div>
                      <strong>{item.plan}</strong>
                      <small>
                        {item.subscriptions} subscriptions · {item.percentage}%
                      </small>
                    </div>
                    <b>{formatCurrency(item.revenue)}</b>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ChartEmptyState />
          )}

          <div className={styles.planRevenue}>
            <span>Revenue from selected plans</span>
            <strong>{formatCurrency(filteredPlanRevenue)}</strong>
          </div>
        </div>
      </section>

      {/* Subscription performance */}
      <section className={styles.performanceSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Subscription Performance</h2>
            <p>Renewal, expiry and cancellation overview.</p>
          </div>
        </div>

        <div className={styles.performanceGrid}>
          <PerformanceCard
            icon={<Clock3 size={18} />}
            label="Renewals Due"
            value={reportSummary.renewalsDue}
            description="Upcoming renewals"
            variant="amber"
          />

          <PerformanceCard
            icon={<AlertCircle size={18} />}
            label="Expired"
            value={reportSummary.expiredSubscriptions}
            description="Subscriptions expired"
            variant="red"
          />

          <PerformanceCard
            icon={<XCircle size={18} />}
            label="Cancelled"
            value={reportSummary.cancelledSubscriptions}
            description="Cancelled subscriptions"
            variant="gray"
          />

          <PerformanceCard
            icon={<TrendingUp size={18} />}
            label="Churn Rate"
            value={`${reportSummary.churnRate}%`}
            description="Platform churn rate"
            variant="green"
          />
        </div>
      </section>

      {/* Renewal records table */}
      <section className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Renewal & Subscription Records</h2>
            <p>Review upcoming renewals and subscription outcomes.</p>
          </div>
          <span className={styles.resultCount}>
            {filteredRenewals.length} results
          </span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>SUBSCRIPTION ID</th>
                <th>BUSINESS</th>
                <th>PLAN</th>
                <th>RENEWAL / END DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {paginatedRenewals.map((record) => (
                <tr key={record.id}>
                  <td className={styles.subscriptionId}>{record.id}</td>
                  <td className={styles.businessName}>
                    {record.businessName}
                  </td>
                  <td>
                    <span className={styles.planBadge}>{record.plan}</span>
                  </td>
                  <td className={styles.dateCell}>
                    {formatFullDate(record.renewalDate)}
                  </td>
                  <td className={styles.amountCell}>
                    {formatCurrency(record.amount)}
                  </td>
                  <td>
                    <span
                      className={`${styles.renewalStatus} ${getRenewalStatus(
                        record.status
                      )}`}
                    >
                      {record.status === "upcoming"
                        ? "Upcoming"
                        : record.status === "expired"
                          ? "Expired"
                          : "Cancelled"}
                    </span>
                  </td>
                </tr>
              ))}

              {paginatedRenewals.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className={styles.emptyState}>
                      <CalendarDays size={27} />
                      <strong>No subscription records found</strong>
                      <p>Try changing the date range or selected plan.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.paginationRow}>
          <span className={styles.showingText}>
            Showing{" "}
            <strong>
              {filteredRenewals.length === 0
                ? 0
                : (currentPage - 1) * PAGE_SIZE + 1}
              –{Math.min(currentPage * PAGE_SIZE, filteredRenewals.length)}
            </strong>{" "}
            of <strong>{filteredRenewals.length}</strong>
          </span>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredRenewals.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>

        <div className={styles.panelFooter}>
          <span>
            Showing {filteredRenewals.length} of {renewalRecords.length}{" "}
            subscription records
          </span>
          <span className={styles.footerInfo}>
            <CheckCircle2 size={14} />
            Platform-level reporting
          </span>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  variant,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  variant: "green" | "blue" | "purple" | "amber";
}) {
  return (
    <div className={styles.statCard}>
      <div className={`${styles.statIcon} ${styles[variant]}`}>
        {icon}
      </div>
      <div className={styles.statContent}>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{hint}</small>
      </div>
    </div>
  );
}

function PerformanceCard({
  icon,
  label,
  value,
  description,
  variant,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  description: string;
  variant: "amber" | "red" | "gray" | "green";
}) {
  return (
    <div className={styles.performanceCard}>
      <div className={`${styles.performanceIcon} ${styles[variant]}`}>
        {icon}
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{description}</small>
      </div>
    </div>
  );
}

function ChartEmptyState() {
  return (
    <div className={styles.chartEmpty}>
      <Activity size={25} />
      <strong>No chart data available</strong>
      <span>Try selecting another date range.</span>
    </div>
  );
}

