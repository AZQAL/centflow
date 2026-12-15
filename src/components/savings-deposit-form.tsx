"use client";

import { useActionState, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createSavingsDeposit } from "@/app/tabungan/actions";
import { getJakartaDateTimeLocal } from "@/lib/datetime";
import type { SavingsActionState } from "@/lib/savings-types";

const initialState: SavingsActionState = {
  status: "idle",
  message: "",
};

export function SavingsDepositForm({
  goalId,
  defaultDepositedAt,
}: {
  goalId: string;
  defaultDepositedAt: string;
}) {
  const [state, formAction, isPending] = useActionState(
    createSavingsDeposit,
    initialState,
  );
  const [clientError, setClientError] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [depositedAt, setDepositedAt] = useState(defaultDepositedAt);

  useEffect(() => {
    if (state.status === "success") {
      setAmount("");
      setNote("");
      setDepositedAt(getJakartaDateTimeLocal());
    }
  }, [state]);

  function validateForm(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const amount = formData.get("amount");
    if (
      typeof amount !== "string" ||
      !/^\d+$/.test(amount) ||
      !Number.isSafeInteger(Number(amount)) ||
      Number(amount) <= 0
    ) {
      event.preventDefault();
      setClientError("Nominal setoran harus berupa angka bulat lebih besar dari nol.");
      return;
    }

    setClientError("");
  }

  const message = clientError || state.message;
  const isError = Boolean(clientError) || state.status === "error";

  return (
    <form
      id={`savings-deposit-form-${goalId}`}
      action={formAction}
      onSubmit={validateForm}
      className="space-y-4"
    >
      <input type="hidden" name="goalId" value={goalId} />
      <div className="space-y-2">
        <label
          htmlFor="deposit-amount"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Nominal setoran (Rp)
        </label>
        <input
          id="deposit-amount"
          name="amount"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          value={amount}
          onChange={(event) => {
            setAmount(event.currentTarget.value);
            setClientError("");
          }}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 outline-none focus:border-[var(--forest)]"
          placeholder="Contoh: 250000"
        />
      </div>
      <div className="space-y-2">
        <label
          htmlFor="deposit-date"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Tanggal dan waktu
        </label>
        <input
          id="deposit-date"
          name="depositedAt"
          type="datetime-local"
          step="60"
          value={depositedAt}
          onChange={(event) => setDepositedAt(event.currentTarget.value)}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 outline-none focus:border-[var(--forest)]"
        />
        <p className="text-xs text-[var(--muted)]">Zona waktu Asia/Jakarta.</p>
      </div>
      <div className="space-y-2">
        <label
          htmlFor="deposit-note"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Catatan <span className="font-normal text-[var(--muted)]">(opsional)</span>
        </label>
        <input
          id="deposit-note"
          name="note"
          type="text"
          value={note}
          onChange={(event) => setNote(event.currentTarget.value)}
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 outline-none focus:border-[var(--forest)]"
          placeholder="Catatan setoran"
        />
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
        className="min-h-12 w-full rounded-2xl bg-[var(--forest)] px-5 font-semibold text-white hover:bg-[#194b38] disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? "Menyimpan..." : "Catat setoran"}
      </button>
    </form>
  );
}
