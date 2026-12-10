
"use client";

import Link from "next/link";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  LifeBuoy,
  TrendingUp,
  Users,
  Wallet,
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
import { Card } from "@/components/ui/card";

import {
  platformMetrics,
  subscriptionSummary,
  revenueSummary,
  registrationTrend,
  planDistribution,
  recentBusinesses,
  platformAlerts,
  recentPlatformActivity,
} from "../mock/dashboard-data";

import styles from "./DashboardView.module.css";

const metricIcons = [Building2, CheckCircle2, Users, AlertCircle];

const alertIcons = {
  danger: AlertCircle,
  warning: AlertTriangle,
  info: LifeBuoy,
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(value);

const formatAxisValue = (value: number) =>
  value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value);

export function DashboardView() {
  const totalPlanBusinesses = planDistribution.reduce(
    (total, item) => total + item.businesses,
    0,
  );

  return (
    <div className={styles.dashboard}>
      <PageHeader
        title="Platform overview"
        description="Monitor RetailOS growth, subscriptions and platform performance."
        actions={
          <div className={styles.dateLabel}>
            <CalendarDays size={16} aria-hidden />
            <span>Platform-wide overview</span>
          </div>
        }
      />

      {/* Business metrics */}
      <section className={styles.kpiGrid} aria-label="Business metrics">
        {platformMetrics.map((metric, index) => {
          const Icon = metricIcons[index];

          return (
            <Card className={styles.kpiCard} key={metric.label}>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>{metric.label}</span>
                <span className={styles.kpiIcon} data-tone={metric.tone}>
                  <Icon size={19} aria-hidden />
                </span>
              </div>

              <strong className={styles.kpiValue}>{metric.value}</strong>

              <div className={styles.kpiFooter}>
                {metric.trend ? (
                  <span className={styles.trendPositive}>
                    <ArrowUpRight size={14} aria-hidden />
                    {metric.trend}
                  </span>
                ) : (
                  <span className={styles.trendNeutral}>Platform status</span>
                )}

                <span className={styles.kpiHelper}>{metric.helper}</span>
              </div>
            </Card>
          );
        })}
      </section>

      {/* Subscription and revenue summaries */}
      <section className={styles.summaryGrid}>
        <Card className={styles.summaryCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Subscription summary</h2>
              <p className={styles.sectionDescription}>
                Current subscription status across businesses
              </p>
            </div>
            <span className={styles.summaryIcon}>
              <CreditCard size={18} aria-hidden />
            </span>
          </div>

          <div className={styles.summaryMetrics}>
            {subscriptionSummary.map((item) => (
              <div className={styles.summaryMetric} key={item.label}>
                <span className={styles.metricLabel}>{item.label}</span>
                <strong data-tone={item.tone}>{item.value}</strong>
                <small>{item.description}</small>
              </div>
            ))}
          </div>

          <Link
            href="/super-admin/subscriptions"
            className={styles.cardLink}
          >
            Manage subscriptions <ArrowRight size={15} aria-hidden />
          </Link>
        </Card>

        <Card className={styles.summaryCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Revenue summary</h2>
              <p className={styles.sectionDescription}>
                Overview of recorded platform payments
              </p>
            </div>
            <span className={styles.summaryIcon}>
              <Wallet size={18} aria-hidden />
            </span>
          </div>

          <div className={styles.revenueMetrics}>
            {revenueSummary.map((item) => (
              <div className={styles.revenueMetric} key={item.label}>
                <span className={styles.metricLabel}>{item.label}</span>
                <strong>{formatCurrency(item.value)}</strong>
                <small>{item.description}</small>
              </div>
            ))}
          </div>

          <Link href="/super-admin/payments" className={styles.cardLink}>
            View all payments <ArrowRight size={15} aria-hidden />
          </Link>
        </Card>
      </section>

      {/* Registration and plan charts */}
      <section className={styles.chartGrid}>
        <Card className={styles.panel}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Business registrations</h2>
              <p className={styles.sectionDescription}>
                New businesses registered throughout the year
              </p>
            </div>
            <span className={styles.chartBadge}>
              <TrendingUp size={14} aria-hidden />
              12 months
            </span>
          </div>

          <div className={styles.chartMeta}>
            <span className={styles.legendDot} />
            <span>New registrations</span>
          </div>

          <div className={styles.registrationChart}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={registrationTrend}
                margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="businessRegistrationFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--color-chart-1)"
                      stopOpacity={0.22}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-chart-1)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="var(--color-chart-grid)"
                  strokeDasharray="3 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "var(--color-text-subtle)",
                    fontSize: 11,
                  }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "var(--color-text-subtle)",
                    fontSize: 11,
                  }}
                  tickFormatter={formatAxisValue}
                />

                <Tooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    color: "var(--color-text)",
                    fontSize: 12,
                  }}
                  formatter={(value) => [
                    `${Number(value).toLocaleString("en-PK")} businesses`,
                    "Registrations",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="businesses"
                  name="Registrations"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2.5}
                  fill="url(#businessRegistrationFill)"
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className={styles.panel}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Subscription distribution</h2>
              <p className={styles.sectionDescription}>
                Businesses grouped by subscription plan
              </p>
            </div>
          </div>

          <div className={styles.distributionChart}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planDistribution}
                  dataKey="businesses"
                  nameKey="plan"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="var(--color-surface)"
                  strokeWidth={3}
                >
                  {planDistribution.map((item) => (
                    <Cell key={item.plan} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    color: "var(--color-text)",
                    fontSize: 12,
                  }}
                  formatter={(value) => [
                    `${Number(value).toLocaleString("en-PK")} businesses`,
                    "Accounts",
                  ]}
                />

                <text
                  x="50%"
                  y="47%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={styles.donutValue}
                >
                  {totalPlanBusinesses.toLocaleString("en-PK")}
                </text>
                <text
                  x="50%"
                  y="57%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={styles.donutLabel}
                >
                  Businesses
                </text>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.planLegend}>
            {planDistribution.map((item) => (
              <div className={styles.planLegendItem} key={item.plan}>
                <span
                  className={styles.planDot}
                  style={{ background: item.color }}
                />
                <span>{item.plan}</span>
                <strong>{item.businesses}</strong>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Recent businesses and alerts */}
      <section className={styles.bottomGrid}>
        <Card className={styles.panel}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Recent businesses</h2>
              <p className={styles.sectionDescription}>
                Latest businesses registered on RetailOS
              </p>
            </div>

            <Link href="/super-admin/businesses" className={styles.viewAll}>
              View all <ArrowRight size={14} aria-hidden />
            </Link>
          </div>

          <div className={styles.tableScroll}>
            <table className={styles.businessTable}>
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Plan</th>
                  <th>Registered</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentBusinesses.map((business) => (
                  <tr key={business.id}>
                    <td>
                      <div className={styles.businessCell}>
                        <span className={styles.businessAvatar}>
                          {business.name.charAt(0)}
                        </span>
                        <span className={styles.businessInfo}>
                          <strong>{business.name}</strong>
                          <small>{business.owner}</small>
                        </span>
                      </div>
                    </td>
                    <td>{business.plan}</td>
                    <td>{business.registeredAt}</td>
                    <td>
                      <span
                        className={styles.status}
                        data-status={business.status}
                      >
                        {business.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className={styles.panel}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Platform alerts</h2>
              <p className={styles.sectionDescription}>
                Items that need administrator attention
              </p>
            </div>
            <span className={styles.alertCount}>
              {platformAlerts.length}
            </span>
          </div>

          <div className={styles.alertList}>
            {platformAlerts.map((alert) => {
              const Icon = alertIcons[alert.type];

              return (
                <div className={styles.alertItem} key={alert.id}>
                  <span
                    className={styles.alertIcon}
                    data-type={alert.type}
                  >
                    <Icon size={17} aria-hidden />
                  </span>

                  <div className={styles.alertInfo}>
                    <strong>{alert.title}</strong>
                    <p>{alert.description}</p>
                    <small>{alert.time}</small>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.alertFooter}>
            <Link href="/super-admin/payments">
              Review payments <ArrowRight size={14} aria-hidden />
            </Link>
            <Link href="/super-admin/support">
              Support tickets <ArrowRight size={14} aria-hidden />
            </Link>
          </div>
        </Card>
      </section>

      {/* Recent platform activity */}
      <section>
        <Card className={styles.panel}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Recent platform activity</h2>
              <p className={styles.sectionDescription}>
                Latest administrative actions across the platform
              </p>
            </div>

            <Link
              href="/super-admin/activity-logs"
              className={styles.viewAll}
            >
              View activity logs <ArrowRight size={14} aria-hidden />
            </Link>
          </div>

          <div className={styles.activityList}>
            {recentPlatformActivity.map((activity) => (
              <div className={styles.activityItem} key={activity.id}>
                <span className={styles.activityIcon}>
                  <Activity size={17} aria-hidden />
                </span>

                <div className={styles.activityInfo}>
                  <p>
                    <strong>{activity.actor}</strong>{" "}
                    {activity.action}{" "}
                    <strong>{activity.target}</strong>
                  </p>
                  <small>{activity.time}</small>
                </div>

                <ArrowDownRight
                  size={16}
                  className={styles.activityArrow}
                  aria-hidden
                />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <div className={styles.demoNotice}>
        <span />
        Overview preview · Sample platform data for demonstration
      </div>
    </div>
  );
}

