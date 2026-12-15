"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-types";
import { requireSession } from "@/lib/auth-server";
import { parseJakartaDateTimeLocal } from "@/lib/datetime";
import {
  isCategoryForType,
  isTransactionType,
} from "@/lib/transaction-options";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function createTransaction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();

  const typeValue = formData.get("type");
  const amountValue = formData.get("amount");
  const categoryValue = formData.get("category");
  const noteValue = formData.get("note");
  const occurredAtValue = formData.get("occurredAt");

  if (
    !isTransactionType(typeValue) ||
    typeof amountValue !== "string" ||
    typeof categoryValue !== "string" ||
    (noteValue !== null && typeof noteValue !== "string") ||
    typeof occurredAtValue !== "string"
  ) {
    return {
      status: "error",
      message: "Data transaksi tidak lengkap atau tidak valid.",
    };
  }

  if (!/^\d+$/.test(amountValue)) {
    return {
      status: "error",
      message: "Jumlah harus berupa angka bulat lebih besar dari nol.",
    };
  }

  const amount = Number(amountValue);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return {
      status: "error",
      message: "Jumlah harus berupa angka bulat yang valid lebih besar dari nol.",
    };
  }

  if (!isCategoryForType(typeValue, categoryValue)) {
    return {
      status: "error",
      message: "Pilih kategori yang sesuai dengan jenis transaksi.",
    };
  }

  const occurredAt = parseJakartaDateTimeLocal(occurredAtValue);
  if (!occurredAt) {
    return {
      status: "error",
      message: "Tanggal dan waktu transaksi tidak valid.",
    };
  }

  const note =
    typeof noteValue === "string" && noteValue.trim()
      ? noteValue.trim()
      : null;
  const { error } = await supabaseAdmin.from("transactions").insert({
    type: typeValue,
    amount,
    category: categoryValue,
    note,
    occurred_at: occurredAt.toISOString(),
  });

  if (error) {
    console.error("Failed to create transaction.", error);
    return {
      status: "error",
      message: "Transaksi gagal disimpan. Periksa koneksi database lalu coba lagi.",
    };
  }

  revalidatePath("/transactions");
  revalidatePath("/");

  return { status: "success", message: "Transaksi berhasil disimpan." };
}

export async function deleteTransaction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();

  const transactionId = formData.get("id");
  if (
    typeof transactionId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      transactionId,
    )
  ) {
    return { status: "error", message: "Transaksi yang dipilih tidak valid." };
  }

  const { data, error } = await supabaseAdmin
    .from("transactions")
    .delete()
    .eq("id", transactionId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Failed to delete transaction.", error);
    return {
      status: "error",
      message: "Transaksi gagal dihapus. Periksa koneksi database lalu coba lagi.",
    };
  }

  if (!data) {
    return {
      status: "error",
      message: "Transaksi tidak ditemukan atau sudah dihapus.",
    };
  }

  revalidatePath("/transactions");
  revalidatePath("/");

  return { status: "success", message: "Transaksi berhasil dihapus." };
}
