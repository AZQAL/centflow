import "server-only";

import { requireSession } from "@/lib/auth-server";
import { getAllTransactions } from "@/lib/transactions-data";
import {
  getJakartaDateKey,
  getJakartaMonth,
  getJakartaMonthRange,
} from "@/lib/datetime";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

const RECENT_ACTIVITY_LIMIT = 6;

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

export type DailyExpensePoint = {
  day: string;
  amount: number;
};

export type CategoryExpensePoint = {
  category: string;
  amount: number;
};

export type MonthlyComparisonPoint = {
  month: string;
  income: number;
  expense: number;
};

export type DashboardData = {
  currentMonth: string;
  initialBalance: bigint;
  totalBalance: bigint;
  monthlyIncome: bigint;
  monthlyExpense: bigint;
  dailyExpenses: DailyExpensePoint[];
  categoryExpenses: CategoryExpensePoint[];
  monthlyComparison: MonthlyComparisonPoint[];
  hasDailyExpenses: boolean;
  hasCategoryExpenses: boolean;
  recentTransactions: Transaction[];
};

function getLastSixMonths(currentMonth: string): string[] {
  const [yearText, monthText] = currentMonth.split("-");
  const year = Number(yearText);
  const month = Number(monthText);

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (5 - index), 1));
    const monthValue = String(date.getUTCMonth() + 1).padStart(2, "0");
    return `${date.getUTCFullYear()}-${monthValue}`;
  });
}

function getMonthDayCount(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
}

function getMonthLabel(month: string): string {
  const date = new Date(`${month}-01T12:00:00Z`);
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export async function getDashboardData(): Promise<DashboardData> {
  await requireSession();

  const { data: settings, error: settingsError } = await supabaseAdmin
    .from("settings")
    .select("initial_balance")
    .eq("id", 1)
    .maybeSingle();

  if (settingsError) {
    console.error("Failed to load dashboard settings.", settingsError);
    throw new Error("Saldo awal gagal dimuat dari database.");
  }

  const transactions = await getAllTransactions();
  const now = new Date();
  const currentMonth = getJakartaMonth(now);
  const currentMonthRange = getJakartaMonthRange(currentMonth);

  if (!currentMonthRange) {
    throw new Error("Bulan saat ini tidak dapat ditentukan.");
  }

  const months = getLastSixMonths(currentMonth);
  const monthlyTotals = new Map(
    months.map((month) => [
      month,
      { income: BigInt(0), expense: BigInt(0) },
    ]),
  );
  const categoryTotals = new Map<string, bigint>();
  const dailyTotals = new Map<string, bigint>();

  let totalIncome = BigInt(0);
  let totalExpense = BigInt(0);
  let monthlyIncome = BigInt(0);
  let monthlyExpense = BigInt(0);

  for (const transaction of transactions) {
    const amount = transaction.amount;
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new Error("Database berisi jumlah transaksi di luar rentang aman.");
    }
    const preciseAmount = BigInt(amount);

    const occurredAt = new Date(transaction.occurred_at);
    if (Number.isNaN(occurredAt.getTime())) {
      throw new Error("Database berisi tanggal transaksi yang tidak valid.");
    }

    const monthKey = getJakartaMonth(occurredAt);
    const isCurrentMonth =
      occurredAt >= new Date(currentMonthRange.start) &&
      occurredAt < new Date(currentMonthRange.end);
    const monthlyTotal = monthlyTotals.get(monthKey);

    if (transaction.type === "income") {
      totalIncome += preciseAmount;
      if (monthlyTotal) {
        monthlyTotal.income += preciseAmount;
      }
      if (isCurrentMonth) {
        monthlyIncome += preciseAmount;
      }
    } else {
      totalExpense += preciseAmount;
      if (monthlyTotal) {
        monthlyTotal.expense += preciseAmount;
      }
      if (isCurrentMonth) {
        monthlyExpense += preciseAmount;
        const dateKey = getJakartaDateKey(occurredAt);
        dailyTotals.set(
          dateKey,
          (dailyTotals.get(dateKey) ?? BigInt(0)) + preciseAmount,
        );
        categoryTotals.set(
          transaction.category,
          (categoryTotals.get(transaction.category) ?? BigInt(0)) + preciseAmount,
        );
      }
    }
  }

  const dayCount = getMonthDayCount(currentMonth);
  const dailyExpenses = Array.from({ length: dayCount }, (_, index) => {
    const day = String(index + 1).padStart(2, "0");
    return {
      day: String(index + 1),
      amount: Number(dailyTotals.get(`${currentMonth}-${day}`) ?? BigInt(0)),
    };
  });

  const categoryExpenses = [...categoryTotals.entries()]
    .map(([category, amount]) => ({ category, amount: Number(amount) }))
    .sort((left, right) => right.amount - left.amount);

  const monthlyComparison = months.map((month) => {
    const total = monthlyTotals.get(month);
    if (!total) {
      throw new Error("Data perbandingan bulanan tidak lengkap.");
    }

    return {
      month: getMonthLabel(month),
      income: Number(total.income),
      expense: Number(total.expense),
    };
  });

  const initialBalanceValue = settings?.initial_balance ?? 0;
  if (!Number.isSafeInteger(initialBalanceValue)) {
    throw new Error("Saldo awal berada di luar rentang angka yang didukung.");
  }
  const initialBalance = BigInt(initialBalanceValue);

  return {
    currentMonth,
    initialBalance,
    totalBalance: initialBalance + totalIncome - totalExpense,
    monthlyIncome,
    monthlyExpense,
    dailyExpenses,
    categoryExpenses,
    monthlyComparison,
    hasDailyExpenses: monthlyExpense > BigInt(0),
    hasCategoryExpenses: categoryExpenses.length > 0,
    recentTransactions: transactions.slice(0, RECENT_ACTIVITY_LIMIT),
  };
}
