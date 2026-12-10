"use client";

import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight,
  Banknote, CalendarDays, Clock3, CreditCard, Package, Plus,
  ShoppingBag, ShoppingCart, TrendingUp, Users, Wallet,
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { PageHeader } from "@/components/app/shared/PageHeader";
import { Card } from "@/components/ui/card";
import type { DashboardPeriod } from "../types/dashboard";
import {
  businessSummary, getSalesTrend, invoiceCount, kpiMetrics,
  recentActivities, stockAlerts, topProducts,
} from "../mock/dashboard-data";
import styles from "./DashboardView.module.css";

const periodOptions: { label: string; value: DashboardPeriod }[] = [
  { label: "Today", value: "today" },
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
];

const kpiIcons = [Banknote, ShoppingCart, Package, Users];
const quickActions = [
  { label: "New sale", description: "Create a customer invoice", icon: ShoppingBag, tone: "primary" },
  { label: "Add product", description: "Update your catalogue", icon: Package, tone: "sage" },
  { label: "Purchase entry", description: "Record received stock", icon: ShoppingCart, tone: "sand" },
  { label: "Add customer", description: "Save a customer profile", icon: Users, tone: "slate" },
];

const activityIcons = {
  sale: ShoppingBag,
  purchase: Package,
  payment: Wallet,
  customer: Users,
  return: ArrowDownRight,
};

const formatAxisValue = (value: number) =>
  value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(value);

export function DashboardView() {
  const [period, setPeriod] = useState<DashboardPeriod>("7d");
  const [selectedQuickAction, setSelectedQuickAction] = useState<string | null>(null);
  const chartData = useMemo(() => getSalesTrend(period), [period]);

  return (
    <div className={styles.dashboard}>
      <PageHeader
        title="Good morning, Ahmed"
        description="Here’s what’s happening with your business today."
        actions={
          <div className={styles.dateLabel}>
            <CalendarDays size={16} aria-hidden />
            <span>Tuesday, 8 December 2026</span>
          </div>
        }
      />

      <section className={styles.kpiGrid} aria-label="Business key metrics">
        {kpiMetrics.map((metric, index) => {
          const Icon = kpiIcons[index];
          return (
            <Card className={styles.kpiCard} key={metric.label}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>{metric.label}</span>
                <span className={styles.kpiIcon}><Icon size={19} aria-hidden /></span>
              </div>
              <div className={styles.kpiValue}>{metric.value}</div>
              <div className={styles.kpiFooter}>
                <span className={styles.trendPositive}><ArrowUpRight size={14} />{metric.change}</span>
                <span className={styles.kpiHelper}>{metric.helper}</span>
              </div>
            </Card>
          );
        })}
      </section>

      <section className={styles.primaryGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Sales overview</h2>
              <p className={styles.sectionDescription}>Compare sales and purchases over time</p>
            </div>
            <div className={styles.periodSwitch} role="group" aria-label="Sales chart period">
              {periodOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={styles.periodButton}
                  data-active={period === option.value}
                  onClick={() => setPeriod(option.value)}
                  aria-pressed={period === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.chartMeta}>
            <div><span className={styles.legendDot} /><span>Sales</span><strong>Rs. 284,650</strong></div>
            <div><span className={styles.legendDotPurchase} /><span>Purchases</span><strong>Rs. 168,420</strong></div>
          </div>
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--color-text-subtle)", fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--color-text-subtle)", fontSize: 11 }} tickFormatter={formatAxisValue} />
                <Tooltip
                  contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: 8, color: "var(--color-text)", fontSize: 12 }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Legend verticalAlign="top" height={0} />
                <Area type="monotone" dataKey="sales" name="Sales" stroke="var(--color-chart-1)" strokeWidth={2.5} fill="url(#salesFill)" />
                <Area type="monotone" dataKey="purchases" name="Purchases" stroke="var(--color-chart-2)" strokeWidth={2.5} fill="url(#purchaseFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className={styles.summaryCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Business summary</h2>
              <p className={styles.sectionDescription}>Today’s financial snapshot</p>
            </div>
            <span className={styles.summaryIcon}><Wallet size={18} /></span>
          </div>
          <div className={styles.summaryRows}>
            {businessSummary.map((item) => (
              <div className={styles.summaryRow} key={item.label} data-emphasis={Boolean(item.emphasis)}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <div className={styles.invoiceSummary}>
            <div className={styles.invoiceIcon}><CreditCard size={17} /></div>
            <div><strong>{invoiceCount} invoices</strong><span>Generated today</span></div>
            <TrendingUp size={17} className={styles.invoiceTrend} />
          </div>
          <p className={styles.summaryNote}>Profit is an estimate based on recorded sales, purchase costs and expenses.</p>
        </Card>
      </section>

      <section className={styles.quickSection}>
        <div className={styles.sectionHeading}>
          <div><h2 className={styles.sectionTitle}>Quick actions</h2><p className={styles.sectionDescription}>Common tasks to keep your shop moving</p></div>
        </div>
        <div className={styles.quickGrid}>
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button type="button" className={styles.quickAction} key={action.label} onClick={() => setSelectedQuickAction(action.label)}>
                <span className={styles.quickIcon} data-tone={action.tone}><Icon size={19} /></span>
                <span className={styles.quickText}><strong>{action.label}</strong><small>{action.description}</small></span>
                <Plus size={17} className={styles.quickPlus} />
              </button>
            );
          })}
        </div>
        {selectedQuickAction ? (
          <p className={styles.quickFeedback} role="status">
            {selectedQuickAction} selected. This module will be connected when its frontend page is implemented.
          </p>
        ) : null}
      </section>

      <section className={styles.secondaryGrid}>
        <Card className={styles.tableCard}>
          <div className={styles.sectionHeader}>
            <div><h2 className={styles.sectionTitle}>Top-selling products</h2><p className={styles.sectionDescription}>Best performers this month</p></div>
            <span className={styles.subtleAction}>Top 4</span>
          </div>
          <div className={styles.tableScroll}>
            <table className={styles.productTable}>
              <thead><tr><th>Product</th><th>Qty sold</th><th className={styles.alignRight}>Sales</th></tr></thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={product.id}>
                    <td><div className={styles.productCell}><span className={styles.productNumber}>{String(index + 1).padStart(2, "0")}</span><span><strong>{product.name}</strong><small>{product.category}</small></span></div></td>
                    <td>{product.quantity}</td>
                    <td className={styles.alignRight}><strong>{formatCurrency(product.revenue)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className={styles.alertCard} id="stock-alerts">
          <div className={styles.sectionHeader}>
            <div><h2 className={styles.sectionTitle}>Stock alerts</h2><p className={styles.sectionDescription}>Items that need your attention</p></div>
            <span className={styles.alertCount}>{stockAlerts.length} alerts</span>
          </div>
          <div className={styles.alertList}>
            {stockAlerts.map((alert) => (
              <div className={styles.alertItem} key={alert.id}>
                <span className={styles.alertIcon} data-type={alert.type}><AlertTriangle size={17} /></span>
                <span className={styles.alertInfo}><strong>{alert.name}</strong><small>{alert.detail}</small></span>
                <span className={styles.alertStatus} data-type={alert.type}><strong>{alert.stock}</strong><small>{alert.threshold}</small></span>
              </div>
            ))}
          </div>
          <div className={styles.alertFooter}><span>Review stock to avoid missed sales</span><ArrowRight size={15} /></div>
        </Card>
      </section>

      <section className={styles.activitySection}>
        <Card className={styles.activityCard}>
          <div className={styles.sectionHeader}>
            <div><h2 className={styles.sectionTitle}>Recent activity</h2><p className={styles.sectionDescription}>Latest updates across your business</p></div>
            <span className={styles.activityLive}><Activity size={14} /> Live feed preview</span>
          </div>
          <div className={styles.activityList}>
            {recentActivities.map((activity) => {
              const Icon = activityIcons[activity.kind];
              return (
                <div className={styles.activityItem} key={activity.id}>
                  <span className={styles.activityIcon} data-kind={activity.kind}><Icon size={17} /></span>
                  <span className={styles.activityInfo}><strong>{activity.title}</strong><small>{activity.description}</small></span>
                  <span className={styles.activityAmount}>{activity.amount}</span>
                  <span className={styles.activityTime}><Clock3 size={12} />{activity.time}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <div className={styles.demoNotice}>
        <span className={styles.demoDot} />
        Dashboard preview · Sample data for demonstration
      </div>
    </div>
  );
}
