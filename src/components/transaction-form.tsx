"use client";

import { useActionState, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createTransaction } from "@/app/transactions/actions";
import { getJakartaDateTimeLocal } from "@/lib/datetime";
import type { ActionState } from "@/lib/action-types";
import {
  TRANSACTION_CATEGORIES,
  type TransactionType,
} from "@/lib/transaction-options";

const initialActionState: ActionState = {
  status: "idle",
  message: "",
};

function formatAmount(value: string): string {
  return value ? new Intl.NumberFormat("id-ID").format(BigInt(value)) : "";
}

export function TransactionForm({
  defaultOccurredAt,
}: {
  defaultOccurredAt: string;
}) {
  const [state, formAction, isPending] = useActionState(
    createTransaction,
    initialActionState,
  );
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState(TRANSACTION_CATEGORIES.expense[0]);
  const [amountDigits, setAmountDigits] = useState("");
  const [amountDisplay, setAmountDisplay] = useState("");
  const [note, setNote] = useState("");
  const [occurredAt, setOccurredAt] = useState(defaultOccurredAt);
  const [clientError, setClientError] = useState("");

  useEffect(() => {
    if (state.status === "success") {
      setType("expense");
      setCategory(TRANSACTION_CATEGORIES.expense[0]);
      setAmountDigits("");
      setAmountDisplay("");
      setNote("");
      setOccurredAt(getJakartaDateTimeLocal());
    }
  }, [state]);

  function validateForm(event: FormEvent<HTMLFormElement>) {
    if (!Number.isSafeInteger(Number(amountDigits)) || Number(amountDigits) <= 0) {
      event.preventDefault();
      setClientError("Jumlah harus berupa angka bulat lebih besar dari nol.");
      return;
    }

    if (!TRANSACTION_CATEGORIES[type].includes(category)) {
      event.preventDefault();
      setClientError("Pilih kategori yang sesuai dengan jenis transaksi.");
      return;
    }

    if (!occurredAt) {
      event.preventDefault();
      setClientError("Tanggal dan waktu transaksi wajib diisi.");
      return;
    }

    setClientError("");
  }

  const message = clientError || state.message;
  const isError = Boolean(clientError) || state.status === "error";
  const availableCategories = TRANSACTION_CATEGORIES[type];

  return (
    <form action={formAction} onSubmit={validateForm} className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold text-[var(--ink)]">
          Jenis transaksi
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {(["expense", "income"] as const).map((transactionType) => (
            <label
              key={transactionType}
              className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 text-sm font-semibold transition ${
                type === transactionType
                  ? "border-[var(--forest)] bg-[var(--forest)] text-white"
                  : "border-black/10 bg-white text-[var(--ink)] hover:border-[var(--forest)]"
              }`}
            >
              <input
                type="radio"
                name="type"
                value={transactionType}
                checked={type === transactionType}
                onChange={() => {
                  setType(transactionType);
                  setCategory(TRANSACTION_CATEGORIES[transactionType][0]);
                  setClientError("");
                }}
                className="sr-only"
              />
              {transactionType === "expense" ? "Pengeluaran" : "Pemasukan"}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <label
          htmlFor="transaction-amount"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Jumlah (Rp)
        </label>
        <input
          id="transaction-amount"
          type="text"
          inputMode="numeric"
          pattern="[0-9.]+"
          maxLength={21}
          value={amountDisplay}
          onChange={(event) => {
            const digits = event.currentTarget.value.replace(/\D/g, "").slice(0, 16);
            setAmountDigits(digits);
            setAmountDisplay(formatAmount(digits));
            setClientError("");
          }}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[var(--ink)] outline-none transition focus:border-[var(--forest)]"
          placeholder="Contoh: 50.000"
        />
        <input type="hidden" name="amount" value={amountDigits} />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="transaction-category"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Kategori
        </label>
        <select
          id="transaction-category"
          name="category"
          value={category}
          onChange={(event) => {
            setCategory(event.currentTarget.value);
            setClientError("");
          }}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[var(--ink)] outline-none transition focus:border-[var(--forest)]"
        >
          {availableCategories.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="transaction-note"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Catatan <span className="font-normal text-[var(--muted)]">(opsional)</span>
        </label>
        <input
          id="transaction-note"
          name="note"
          type="text"
          value={note}
          onChange={(event) => {
            setNote(event.currentTarget.value);
            setClientError("");
          }}
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[var(--ink)] outline-none transition focus:border-[var(--forest)]"
          placeholder="Tambahkan catatan"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="transaction-occurred-at"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Tanggal dan waktu
        </label>
        <input
          id="transaction-occurred-at"
          name="occurredAt"
          type="datetime-local"
          step="60"
          value={occurredAt}
          onChange={(event) => {
            setOccurredAt(event.currentTarget.value);
            setClientError("");
          }}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[var(--ink)] outline-none transition focus:border-[var(--forest)]"
        />
        <p className="text-xs text-[var(--muted)]">Zona waktu Asia/Jakarta.</p>
      </div>

      {message && (
        <p
          role={isError ? "alert" : "status"}
          className={`text-sm ${
            isError ? "text-[var(--terracotta)]" : "text-[var(--forest)]"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-2xl bg-[var(--forest)] px-5 font-semibold text-white transition hover:bg-[#194b38] disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? "Menyimpan..." : "Simpan transaksi"}
      </button>
    </form>
  );
}
