"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteSavingsGoal } from "@/app/tabungan/actions";
import type { SavingsActionState } from "@/lib/savings-types";

const initialState: SavingsActionState = {
  status: "idle",
  message: "",
};

export function DeleteSavingsGoalButton({ goalId }: { goalId: string }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    deleteSavingsGoal,
    initialState,
  );
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (state.redirectTo) {
      router.replace(state.redirectTo);
      router.refresh();
    }
  }, [router, state.redirectTo]);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="goalId" value={goalId} />
      {confirming ? (
        <div className="space-y-2 rounded-2xl border border-[var(--terracotta)]/20 p-4">
          <p className="text-sm text-[var(--ink)]">
            Hapus tabungan ini beserta semua setorannya?
          </p>
          <div className="flex flex-wrap gap-2">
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
              {isPending ? "Menghapus..." : "Ya, hapus tabungan"}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="min-h-11 rounded-xl border border-[var(--terracotta)]/25 px-4 text-sm font-semibold text-[var(--terracotta)]"
        >
          Hapus tabungan
        </button>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm text-[var(--terracotta)]">
          {state.message}
        </p>
      )}
    </form>
  );
}
