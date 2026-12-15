import Link from "next/link";
import { redirect } from "next/navigation";
import { DeleteTransactionButton } from "@/components/delete-transaction-button";
import { TransactionForm } from "@/components/transaction-form";
import {
  getJakartaDateKey,
  getJakartaDateTimeLocal,
  getJakartaMonth,
  getJakartaMonthRange,
} from "@/lib/datetime";
import { getTransactionsPage } from "@/lib/transactions-data";
import type { Database } from "@/lib/supabase/database.types";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const transactionDayFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const transactionTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type TransactionDay = {
  key: string;
  label: string;
  transactions: Transaction[];
};

type TransactionsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function groupTransactionsByDay(transactions: Transaction[]): TransactionDay[] {
  const groups: TransactionDay[] = [];

  for (const transaction of transactions) {
    const date = new Date(transaction.occurred_at);
    const key = getJakartaDateKey(date);
    const lastGroup = groups[groups.length - 1];

    if (lastGroup?.key === key) {
      lastGroup.transactions.push(transaction);
    } else {
      groups.push({
        key,
        label: transactionDayFormatter.format(date),
        transactions: [transaction],
      });
    }
  }

  return groups;
}

export default async function TransactionsPage({
  searchParams,
}: TransactionsPageProps) {
  const params = await searchParams;
  const rawPage = params.page;
  const requestedPage =
    typeof rawPage === "string" && /^\d+$/.test(rawPage)
      ? Number(rawPage)
      : 1;
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const rawMonth = params.month;
  const month =
    rawMonth === undefined
      ? getJakartaMonth()
      : typeof rawMonth === "string"
        ? rawMonth
        : "";
  const monthRange = month ? getJakartaMonthRange(month) : null;
  const result = monthRange ? await getTransactionsPage(page, month) : null;

  if (result && page > result.totalPages) {
    redirect(
      `/transactions?month=${encodeURIComponent(month)}&page=${result.totalPages}`,
    );
  }

  const transactionDays = result
    ? groupTransactionsByDay(result.transactions)
    : [];

  return (
    <div className="space-y-8">
      <header>
        <p className="mb-2 text-sm font-medium text-[var(--muted)]">
          Catat pemasukan dan pengeluaran
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--forest)] sm:text-4xl">
          Transaksi
        </h1>
      </header>

      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
        <h2 className="mb-6 font-display text-xl font-semibold text-[var(--forest)]">
          Tambah transaksi
        </h2>
        <TransactionForm defaultOccurredAt={getJakartaDateTimeLocal()} />
      </section>

      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
              Transaksi tersimpan
            </h2>
            {result && (
              <p className="mt-1 text-sm text-[var(--muted)]">
                {result.totalCount} transaksi pada bulan terpilih
              </p>
            )}
          </div>
          {result && result.totalPages > 1 && (
            <p className="text-sm text-[var(--muted)]">
              Halaman {page} dari {result.totalPages}
            </p>
          )}
        </div>

        <form
          method="get"
          className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-[var(--cream)] p-4"
        >
          <div className="min-w-40 flex-1 space-y-2">
            <label
              htmlFor="transaction-month"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Filter bulan
            </label>
            <input
              id="transaction-month"
              name="month"
              type="month"
              defaultValue={monthRange ? month : ""}
              required
              className="min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-[var(--ink)] outline-none focus:border-[var(--forest)]"
            />
          </div>
          <button
            type="submit"
            className="min-h-11 rounded-xl bg-[var(--forest)] px-4 text-sm font-semibold text-white hover:bg-[#194b38]"
          >
            Terapkan
          </button>
        </form>

        {!result ? (
          <p role="alert" className="rounded-2xl bg-[var(--cream)] px-4 py-5 text-sm text-[var(--terracotta)]">
            Bulan tidak valid. Pilih bulan dengan format yang benar.
          </p>
        ) : result.transactions.length === 0 ? (
          <p className="rounded-2xl bg-[var(--cream)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            Tidak ada transaksi pada bulan ini.
          </p>
        ) : (
          <div className="space-y-6">
            {transactionDays.map((day) => (
              <section key={day.key} aria-labelledby={`day-${day.key}`}>
                <h3
                  id={`day-${day.key}`}
                  className="mb-2 font-display text-base font-semibold capitalize text-[var(--forest)]"
                >
                  {day.label}
                </h3>
                <ul className="divide-y divide-black/5">
                  {day.transactions.map((transaction) => {
                    const isIncome = transaction.type === "income";

                    return (
                      <li
                        key={transaction.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-3 last:pb-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[var(--ink)]">
                            {transaction.note || transaction.category}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {transaction.category} ·{" "}
                            {transactionTimeFormatter.format(
                              new Date(transaction.occurred_at),
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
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
                          <DeleteTransactionButton
                            transactionId={transaction.id}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

        {result && result.totalPages > 1 && (
          <nav
            aria-label="Halaman transaksi"
            className="mt-6 flex items-center justify-between border-t border-black/5 pt-4"
          >
            {page > 1 ? (
              <Link
                href={`/transactions?month=${encodeURIComponent(month)}&page=${page - 1}`}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--cream)]"
              >
                Sebelumnya
              </Link>
            ) : (
              <span />
            )}
            {page < result.totalPages && (
              <Link
                href={`/transactions?month=${encodeURIComponent(month)}&page=${page + 1}`}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--cream)]"
              >
                Berikutnya
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
