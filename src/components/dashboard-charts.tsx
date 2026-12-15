"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  CategoryExpensePoint,
  DailyExpensePoint,
  MonthlyComparisonPoint,
} from "@/lib/dashboard-data";

const chartColors = [
  "#12392b",
  "#e8b53a",
  "#c8553d",
  "#648b71",
  "#d89568",
  "#91a99a",
  "#bb8740",
  "#9a5d4d",
];

const compactRupiahFormatter = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatCompactRupiah(value: number): string {
  return `Rp${compactRupiahFormatter.format(value)}`;
}

function NoChartData({ children }: { children: string }) {
  return (
    <div className="grid h-full min-h-56 place-items-center px-6 text-center text-sm text-[var(--muted)]">
      {children}
    </div>
  );
}

export function DailyExpenseChart({
  data,
  hasExpenses,
}: {
  data: DailyExpensePoint[];
  hasExpenses: boolean;
}) {
  if (!hasExpenses) {
    return <NoChartData>Belum ada pengeluaran pada bulan ini.</NoChartData>;
  }

  return (
    <div className="h-64 w-full" role="img" aria-label="Grafik pengeluaran harian bulan ini">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#e8e4d9" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: "#758078", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval={Math.max(0, Math.ceil(data.length / 10) - 1)}
          />
          <YAxis
            tickFormatter={formatCompactRupiah}
            tick={{ fill: "#758078", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={64}
          />
          <Tooltip
            formatter={(value) => rupiahFormatter.format(Number(value))}
            labelFormatter={(label) => `Tanggal ${label}`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e8e4d9",
              fontSize: 12,
            }}
          />
          <Bar dataKey="amount" name="Pengeluaran" fill="#c8553d" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryExpenseChart({
  data,
}: {
  data: CategoryExpensePoint[];
}) {
  if (data.length === 0) {
    return <NoChartData>Belum ada kategori pengeluaran untuk ditampilkan.</NoChartData>;
  }

  return (
    <div className="grid min-h-64 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,0.8fr)]">
      <div
        className="h-64 min-w-0"
        role="img"
        aria-label="Grafik pengeluaran berdasarkan kategori bulan ini"
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              innerRadius="55%"
              outerRadius="82%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.category}
                  fill={chartColors[index % chartColors.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => rupiahFormatter.format(Number(value))}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e8e4d9",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-col justify-center gap-2 py-2">
        {data.map((entry, index) => (
          <li key={entry.category} className="flex items-start gap-2 text-xs">
            <span
              aria-hidden="true"
              className="mt-0.5 size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: chartColors[index % chartColors.length] }}
            />
            <span className="min-w-0 flex-1 text-[var(--muted)]">
              {entry.category}
            </span>
            <span className="whitespace-nowrap font-medium text-[var(--ink)]">
              {formatCompactRupiah(entry.amount)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MonthlyComparisonChart({
  data,
}: {
  data: MonthlyComparisonPoint[];
}) {
  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Grafik perbandingan pemasukan dan pengeluaran enam bulan"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 4, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#e8e4d9" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#758078", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={formatCompactRupiah}
            tick={{ fill: "#758078", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={64}
          />
          <Tooltip
            formatter={(value) => rupiahFormatter.format(Number(value))}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e8e4d9",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="income" name="Pemasukan" fill="#12392b" radius={[5, 5, 0, 0]} />
          <Bar dataKey="expense" name="Pengeluaran" fill="#c8553d" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
