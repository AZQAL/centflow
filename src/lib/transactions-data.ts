import "server-only";

import { requireSession } from "@/lib/auth-server";
import { getJakartaMonthRange } from "@/lib/datetime";
import { supabaseAdmin } from "@/lib/supabase/server";

export const TRANSACTIONS_PAGE_SIZE = 20;
const ALL_TRANSACTIONS_BATCH_SIZE = 1000;
const MAX_PARALLEL_BATCHES = 5;

export async function getAllTransactions() {
  await requireSession();

  const { count, error: countError } = await supabaseAdmin
    .from("transactions")
    .select("id", { count: "exact", head: true });

  if (countError) {
    console.error("Failed to count transactions.", countError);
    throw new Error("Jumlah transaksi gagal dimuat dari database.");
  }

  if (count === null) {
    throw new Error("Jumlah transaksi tidak dapat dipastikan dari database.");
  }

  const pageCount = Math.ceil(count / ALL_TRANSACTIONS_BATCH_SIZE);
  const transactions: Awaited<
    ReturnType<typeof loadTransactionBatch>
  >["data"] = [];

  for (
    let firstPage = 0;
    firstPage < pageCount;
    firstPage += MAX_PARALLEL_BATCHES
  ) {
    const pageNumbers = Array.from(
      {
        length: Math.min(MAX_PARALLEL_BATCHES, pageCount - firstPage),
      },
      (_, index) => firstPage + index,
    );
    const batches = await Promise.all(
      pageNumbers.map((pageNumber) =>
        loadTransactionBatch(pageNumber * ALL_TRANSACTIONS_BATCH_SIZE),
      ),
    );

    for (const batch of batches) {
      if (batch.error) {
        console.error("Failed to load transactions.", batch.error);
        throw new Error("Transaksi gagal dimuat dari database.");
      }

      transactions.push(...batch.data);
    }
  }

  return transactions;
}

function loadTransactionBatch(start: number) {
  return supabaseAdmin
    .from("transactions")
    .select("id, type, amount, category, note, occurred_at, created_at")
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + ALL_TRANSACTIONS_BATCH_SIZE - 1);
}

export async function getTransactionsPage(page: number, month: string) {
  await requireSession();

  if (!Number.isSafeInteger(page) || page < 1) {
    throw new Error("Nomor halaman transaksi tidak valid.");
  }

  const range = getJakartaMonthRange(month);
  if (!range) {
    throw new Error("Bulan transaksi tidak valid.");
  }

  const { count, error: countError } = await supabaseAdmin
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .gte("occurred_at", range.start)
    .lt("occurred_at", range.end);

  if (countError) {
    console.error("Failed to count transactions.", countError);
    throw new Error("Jumlah transaksi gagal dimuat dari database.");
  }

  if (count === null) {
    throw new Error("Jumlah transaksi tidak dapat dipastikan dari database.");
  }

  const totalPages = Math.max(1, Math.ceil(count / TRANSACTIONS_PAGE_SIZE));
  if (page > totalPages) {
    return { transactions: [], totalCount: count, totalPages };
  }

  const start = (page - 1) * TRANSACTIONS_PAGE_SIZE;
  const end = start + TRANSACTIONS_PAGE_SIZE - 1;
  const { data, error } = await supabaseAdmin
    .from("transactions")
    .select("id, type, amount, category, note, occurred_at, created_at")
    .gte("occurred_at", range.start)
    .lt("occurred_at", range.end)
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, end);

  if (error) {
    console.error("Failed to load transactions.", error);
    throw new Error("Daftar transaksi gagal dimuat dari database.");
  }

  return {
    transactions: data,
    totalCount: count,
    totalPages,
  };
}
