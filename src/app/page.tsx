import {
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
} from "lucide-react";
import {
  CategoryExpenseChart,
  DailyExpenseChart,
  MonthlyComparisonChart,
} from "@/components/dashboard-charts";
import { getDashboardData } from "@/lib/dashboard-data";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const transactionDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

export default async function HomePage() {
  const dashboard = await getDashboardData();
  const monthDate = new Date(`${dashboard.currentMonth}-01T12:00:00Z`);

  const overviewCards = [
    {
      label: "Total saldo",
      value: dashboard.totalBalance,
      icon: Wallet,
      tone: "text-[var(--gold)]",
      description: "Saldo awal + seluruh pemasukan − pengeluaran",
    },
    {
      label: "Pemasukan bulan ini",
      value: dashboard.monthlyIncome,
      icon: ArrowDownRight,
      tone: "text-[var(--forest)]",
      description: "Total pemasukan bulan berjalan",
    },
    {
      label: "Pengeluaran bulan ini",
      value: dashboard.monthlyExpense,
      icon: ArrowUpRight,
      tone: "text-[var(--terracotta)]",
      description: "Total pengeluaran bulan berjalan",
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--muted)]">
            Ruang keuangan pribadimu
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--forest)] sm:text-4xl">
            Ringkasan
          </h1>
        </div>
        <p className="rounded-full bg-white/70 px-4 py-2 text-sm capitalize text-[var(--muted)]">
          {monthFormatter.format(monthDate)}
        </p>
      </header>

      <section
        aria-label="Ringkasan keuangan"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {overviewCards.map(({ label, value, icon: Icon, tone, description }, index) => (
          <article
            key={label}
            className={`rounded-[1.75rem] p-5 sm:p-6 ${
              index === 0
                ? "bg-[var(--forest)] text-white"
                : "bg-[var(--paper)] text-[var(--ink)]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p
                className={`text-sm ${
                  index === 0 ? "text-white/70" : "text-[var(--muted)]"
                }`}
              >
                {label}
              </p>
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-2xl ${
                  index === 0 ? "bg-white/10" : "bg-[var(--cream)]"
                } ${tone}`}
              >
                <Icon aria-hidden="true" size={19} />
              </span>
            </div>
            <p className="mt-7 break-words font-display text-2xl font-semibold sm:text-3xl">
              {rupiahFormatter.format(value)}
            </p>
            <p
              className={`mt-2 text-xs ${
                index === 0 ? "text-white/55" : "text-[var(--muted)]"
              }`}
            >
              {description}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="min-w-0 rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-7">
          <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
            Pengeluaran harian
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Bulan ini · {dashboard.dailyExpenses.length} hari
          </p>
          <div className="mt-4">
            <DailyExpenseChart
              data={dashboard.dailyExpenses}
              hasExpenses={dashboard.hasDailyExpenses}
            />
          </div>
        </article>

        <article className="min-w-0 rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-7">
          <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
            Pengeluaran per kategori
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Proporsi pengeluaran bulan ini
          </p>
          <div className="mt-4">
            <CategoryExpenseChart data={dashboard.categoryExpenses} />
          </div>
        </article>
      </section>

      <section className="min-w-0 rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-7">
        <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
          Pemasukan vs pengeluaran
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Perbandingan enam bulan terakhir
        </p>
        <div className="mt-4">
          <MonthlyComparisonChart data={dashboard.monthlyComparison} />
        </div>
      </section>

      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-7">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
              Aktivitas terbaru
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Transaksi paling baru
            </p>
          </div>
        </div>
        {dashboard.recentTransactions.length === 0 ? (
          <p className="mt-5 rounded-2xl bg-[var(--cream)] px-4 py-5 text-center text-sm text-[var(--muted)]">
            Belum ada transaksi.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-black/5">
            {dashboard.recentTransactions.map((transaction) => {
              const isIncome = transaction.type === "income";

              return (
                <li
                  key={transaction.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-2 last:pb-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--ink)]">
                      {transaction.note || transaction.category}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {transaction.category} ·{" "}
                      {transactionDateFormatter.format(
                        new Date(transaction.occurred_at),
                      )}
                    </p>
                  </div>
                  <p
                    className={`whitespace-nowrap text-sm font-semibold ${
                      isIncome
                        ? "text-[var(--forest)]"
                        : "text-[var(--terracotta)]"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {rupiahFormatter.format(transaction.amount)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
