"use client";

import { useActionState, useState } from "react";
import { deleteTransaction } from "@/app/transactions/actions";
import type { ActionState } from "@/lib/action-types";

const initialActionState: ActionState = {
  status: "idle",
  message: "",
};

export function DeleteTransactionButton({
  transactionId,
}: {
  transactionId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    deleteTransaction,
    initialActionState,
  );
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="id" value={transactionId} />
      {isConfirming ? (
        <div
          role="group"
          aria-label="Konfirmasi hapus transaksi"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <span className="w-full text-right text-xs text-[var(--muted)]">
            Hapus transaksi ini?
          </span>
          <button
            type="button"
            onClick={() => setIsConfirming(false)}
            disabled={isPending}
            className="min-h-11 rounded-xl border border-black/10 px-3 text-sm font-medium text-[var(--ink)] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="min-h-11 rounded-xl bg-[var(--terracotta)] px-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isPending ? "Menghapus..." : "Ya, hapus"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsConfirming(true)}
          className="min-h-11 rounded-xl border border-[var(--terracotta)]/25 px-3 text-sm font-semibold text-[var(--terracotta)] hover:bg-[var(--terracotta)]/5"
        >
          Hapus
        </button>
      )}
      {state.status === "error" && (
        <p role="alert" className="max-w-48 text-right text-xs text-[var(--terracotta)]">
          {state.message}
        </p>
      )}
    </form>
  );
}
