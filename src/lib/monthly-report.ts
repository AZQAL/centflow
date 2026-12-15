import "server-only";

import { requireSession } from "@/lib/auth-server";
import {
  getJakartaMonth,
  getJakartaMonthRange,
} from "@/lib/datetime";
import { getAllTransactions } from "@/lib/transactions-data";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

export type MonthlySummary = {
  month: string;
  openingBalance: bigint;
  income: bigint;
  expense: bigint;
  difference: bigint;
  closingBalance: bigint;
};

export type MonthlyReport = {
  initialBalance: bigint;
  transactions: Transaction[];
  summaries: MonthlySummary[];
};

function monthOrdinal(value: string): number {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

function monthFromOrdinal(value: number): string {
  const year = Math.floor(value / 12);
  const month = (value % 12) + 1;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

function createMonthSequence(start: string, end: string): string[] {
  const first = monthOrdinal(start);
  const last = monthOrdinal(end);

  if (last < first) {
    throw new Error("Rentang bulan rekap tidak valid.");
  }

  return Array.from({ length: last - first + 1 }, (_, index) =>
    monthFromOrdinal(first + index),
  );
}

function toSafeIntegerBigInt(value: number, field: string): bigint {
  if (!Number.isSafeInteger(value)) {
    throw new Error(`${field} berada di luar rentang angka yang didukung.`);
  }

  return BigInt(value);
}

export async function getMonthlyReport(): Promise<MonthlyReport> {
  await requireSession();

  const [transactions, settingsResult] = await Promise.all([
    getAllTransactions(),
    supabaseAdmin
      .from("settings")
      .select("initial_balance")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (settingsResult.error) {
    console.error("Failed to load settings for monthly report.", settingsResult.error);
    throw new Error("Saldo awal gagal dimuat dari database.");
  }

  const rawInitialBalance = settingsResult.data?.initial_balance ?? 0;
  const initialBalance = toSafeIntegerBigInt(rawInitialBalance, "Saldo awal");
  const currentMonth = getJakartaMonth();
  const transactionMonths: string[] = [];

  for (const transaction of transactions) {
    const amount = toSafeIntegerBigInt(transaction.amount, "Jumlah transaksi");
    if (amount <= BigInt(0)) {
      throw new Error("Database berisi jumlah transaksi yang tidak valid.");
    }

    const occurredAt = new Date(transaction.occurred_at);
    if (Number.isNaN(occurredAt.getTime())) {
      throw new Error("Database berisi tanggal transaksi yang tidak valid.");
    }

    transactionMonths.push(getJakartaMonth(occurredAt));
  }

  const firstMonth = transactionMonths.length
    ? transactionMonths.reduce((first, month) =>
        monthOrdinal(month) < monthOrdinal(first) ? month : first,
      )
    : currentMonth;
  const lastTransactionMonth = transactionMonths.reduce(
    (last, month) =>
      monthOrdinal(month) > monthOrdinal(last) ? month : last,
    currentMonth,
  );
  const months = createMonthSequence(firstMonth, lastTransactionMonth);
  const monthlyTotals = new Map(
    months.map((month) => [
      month,
      { income: BigInt(0), expense: BigInt(0) },
    ]),
  );

  for (const transaction of transactions) {
    const month = getJakartaMonth(new Date(transaction.occurred_at));
    const totals = monthlyTotals.get(month);
    if (!totals) {
      throw new Error("Bulan transaksi tidak ditemukan dalam rentang rekap.");
    }

    const amount = BigInt(transaction.amount);
    if (transaction.type === "income") {
      totals.income += amount;
    } else {
      totals.expense += amount;
    }
  }

  let runningBalance = initialBalance;
  const summaries = months.map((month): MonthlySummary => {
    const totals = monthlyTotals.get(month);
    if (!totals) {
      throw new Error("Data ringkasan bulanan tidak lengkap.");
    }

    const openingBalance = runningBalance;
    const difference = totals.income - totals.expense;
    runningBalance += difference;

    return {
      month,
      openingBalance,
      income: totals.income,
      expense: totals.expense,
      difference,
      closingBalance: runningBalance,
    };
  });

  return { initialBalance, transactions, summaries };
}

export function isValidReportMonth(value: string): boolean {
  return getJakartaMonthRange(value) !== null;
}
