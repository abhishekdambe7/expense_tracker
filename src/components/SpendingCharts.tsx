"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS } from "@/lib/categories";
import { formatCurrency } from "@/lib/format";
import type { Transaction } from "@/types/database";

type SpendingChartsProps = {
  transactions: Transaction[];
};

export function SpendingCharts({ transactions }: SpendingChartsProps) {
  const categoryTotals = new Map<string, number>();
  const monthlyTotals = new Map<string, { income: number; expense: number }>();

  transactions.forEach((transaction) => {
    const month = transaction.transaction_date.slice(0, 7);
    const totals = monthlyTotals.get(month) ?? { income: 0, expense: 0 };
    totals[transaction.type] += transaction.amount;
    monthlyTotals.set(month, totals);

    if (transaction.type === "expense") {
      categoryTotals.set(
        transaction.category,
        (categoryTotals.get(transaction.category) ?? 0) + transaction.amount,
      );
    }
  });

  const categoryData = Array.from(categoryTotals, ([name, value]) => ({
    name,
    value,
  })).sort((a, b) => b.value - a.value);
  const monthlyData = Array.from(monthlyTotals, ([month, totals]) => ({
    month,
    ...totals,
  })).sort((a, b) => a.month.localeCompare(b.month));

  return (
    <section className="grid gap-5 xl:grid-cols-2" aria-label="Spending charts">
      <article className="panel min-w-0 p-5">
        <div className="mb-4">
          <h2 className="section-title">Spending by category</h2>
          <p className="mt-1 text-sm text-muted">Where your money went</p>
        </div>
        {categoryData.length ? (
          <div className="grid min-h-[250px] grid-cols-1 items-center sm:grid-cols-[1.15fr_1fr]">
            <div className="h-[250px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {categoryData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="grid gap-3 pb-3 sm:pl-2">
              {categoryData.slice(0, 6).map((item, index) => (
                <li className="flex items-center justify-between gap-3 text-sm" key={item.name}>
                  <span className="flex min-w-0 items-center gap-2 text-muted">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="shrink-0 font-medium text-ink">
                    {formatCurrency(item.value)}
                  </span>
                </li>
              ))}
              {categoryData.length > 6 && (
                <li className="text-xs text-muted">
                  +{categoryData.length - 6} more categories in chart
                </li>
              )}
            </ul>
          </div>
        ) : (
          <ChartEmptyState message="Add an expense to see your category breakdown." />
        )}
      </article>

      <article className="panel min-w-0 p-5">
        <div className="mb-4">
          <h2 className="section-title">Monthly cash flow</h2>
          <p className="mt-1 text-sm text-muted">Income compared with expenses</p>
        </div>
        {monthlyData.length ? (
          <div className="h-[280px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 4, left: 4, bottom: 4 }}>
                <CartesianGrid stroke="#edf1ed" vertical={false} />
                <XAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#728078", fontSize: 12 }}
                  dataKey="month"
                  tickFormatter={(value: string) => {
                    const [year, month] = value.split("-");
                    return new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      year: "2-digit",
                      timeZone: "UTC",
                    }).format(new Date(Date.UTC(Number(year), Number(month) - 1, 1)));
                  }}
                  minTickGap={20}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#728078", fontSize: 11 }}
                  tickFormatter={(value: number) =>
                    value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`
                  }
                  width={48}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  labelFormatter={(value) => {
                    const [year, month] = String(value).split("-");
                    return new Intl.DateTimeFormat("en-US", {
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    }).format(
                      new Date(Date.UTC(Number(year), Number(month) - 1, 1)),
                    );
                  }}
                  cursor={{ fill: "#f5f7f4" }}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#39845e"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={34}
                />
                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill="#e1a099"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <ChartEmptyState message="Add transactions to see your monthly cash flow." />
        )}
      </article>
    </section>
  );
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-[250px] items-center justify-center rounded-xl bg-canvas px-6 text-center text-sm text-muted">
      {message}
    </div>
  );
}
