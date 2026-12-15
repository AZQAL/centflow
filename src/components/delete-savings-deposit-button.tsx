"use client";

import { useActionState, useState } from "react";
import { deleteSavingsDeposit } from "@/app/tabungan/actions";
import type { SavingsActionState } from "@/lib/savings-types";

const initialState: SavingsActionState = {
  status: "idle",
  message: "",
};

export function DeleteSavingsDepositButton({
  goalId,
  depositId,
}: {
  goalId: string;
  depositId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    deleteSavingsDeposit,
    initialState,
  );
  const [confirming, setConfirming] = useState(false);

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="goalId" value={goalId} />
      <input type="hidden" name="depositId" value={depositId} />
      {confirming ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={isPending}
            className="min-h-11 rounded-xl border border-black/10 px-3 text-sm"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="min-h-11 rounded-xl bg-[var(--terracotta)] px-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isPending ? "Menghapus..." : "Konfirmasi hapus"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="min-h-11 rounded-xl border border-[var(--terracotta)]/25 px-3 text-sm font-semibold text-[var(--terracotta)]"
        >
          Hapus setoran
        </button>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-right text-xs text-[var(--terracotta)]">
          {state.message}
        </p>
      )}
    </form>
  );
}
