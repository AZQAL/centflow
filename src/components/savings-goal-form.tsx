"use client";

import { useActionState, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { saveSavingsGoal } from "@/app/tabungan/actions";
import type { SavingsActionState } from "@/lib/savings-types";

const initialState: SavingsActionState = {
  status: "idle",
  message: "",
};

type SavingsGoalFormProps = {
  goalId?: string;
  name?: string;
  target?: number;
  note?: string | null;
};

export function SavingsGoalForm({
  goalId,
  name = "",
  target,
  note = "",
}: SavingsGoalFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(saveSavingsGoal, initialState);
  const [clientError, setClientError] = useState("");

  useEffect(() => {
    if (state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [router, state.redirectTo]);

  function validateForm(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const goalName = formData.get("name");
    const goalTarget = formData.get("target");

    if (typeof goalName !== "string" || !goalName.trim()) {
      event.preventDefault();
      setClientError("Nama tabungan wajib diisi.");
      return;
    }

    const numericTarget =
      typeof goalTarget === "string" && /^\d+$/.test(goalTarget)
        ? Number(goalTarget)
        : NaN;
    if (!Number.isSafeInteger(numericTarget) || numericTarget <= 0) {
      event.preventDefault();
      setClientError("Target harus berupa angka bulat lebih besar dari nol.");
      return;
    }
    setClientError("");
  }

  const message = clientError || state.message;
  const isError = Boolean(clientError) || state.status === "error";

  return (
    <form
      action={formAction}
      onSubmit={validateForm}
      className="space-y-5"
    >
      {goalId && <input type="hidden" name="goalId" value={goalId} />}
      <div className="space-y-2">
        <label htmlFor="savings-name" className="block text-sm font-semibold">
          Nama tabungan
        </label>
        <input
          id="savings-name"
          name="name"
          type="text"
          defaultValue={name}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 outline-none focus:border-[var(--forest)]"
          placeholder="Contoh: Dana liburan"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="savings-target" className="block text-sm font-semibold">
          Target (Rp)
        </label>
        <input
          id="savings-target"
          name="target"
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          defaultValue={target}
          required
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 outline-none focus:border-[var(--forest)]"
          placeholder="Contoh: 10000000"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="savings-note" className="block text-sm font-semibold">
          Catatan <span className="font-normal text-[var(--muted)]">(opsional)</span>
        </label>
        <textarea
          id="savings-note"
          name="note"
          defaultValue={note ?? ""}
          rows={3}
          className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none focus:border-[var(--forest)]"
          placeholder="Catatan tentang target tabungan"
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
        {isPending ? "Menyimpan..." : goalId ? "Simpan perubahan" : "Buat tabungan"}
      </button>
    </form>
  );
}
