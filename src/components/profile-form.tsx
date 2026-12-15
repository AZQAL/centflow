"use client";

import { useActionState, useState } from "react";
import type { FormEvent } from "react";
import { saveProfileSettings } from "@/app/profile/actions";
import type { ActionState } from "@/lib/action-types";
import type { ProfileSettings } from "@/lib/profile-types";

const initialActionState: ActionState = {
  status: "idle",
  message: "",
};

export function ProfileForm({ settings }: { settings: ProfileSettings }) {
  const [state, formAction, isPending] = useActionState(
    saveProfileSettings,
    initialActionState,
  );
  const [clientError, setClientError] = useState("");

  function validateForm(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const displayName = formData.get("displayName");
    const initialBalance = formData.get("initialBalance");

    if (typeof displayName !== "string" || !displayName.trim()) {
      event.preventDefault();
      setClientError("Nama tampilan wajib diisi.");
      return;
    }

    if (
      typeof initialBalance !== "string" ||
      !/^-?\d+$/.test(initialBalance) ||
      !Number.isSafeInteger(Number(initialBalance))
    ) {
      event.preventDefault();
      setClientError("Saldo awal harus berupa bilangan bulat Rupiah yang valid.");
      return;
    }

    setClientError("");
  }

  const message = clientError || state.message;
  const isError = Boolean(clientError) || state.status === "error";

  return (
    <form action={formAction} onSubmit={validateForm} className="space-y-5">
      <div className="space-y-2">
        <label
          htmlFor="displayName"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Nama tampilan
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          autoComplete="name"
          defaultValue={settings.display_name}
          required
          onChange={() => setClientError("")}
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[var(--ink)] outline-none transition focus:border-[var(--forest)]"
          placeholder="Masukkan nama tampilan"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="initialBalance"
          className="block text-sm font-semibold text-[var(--ink)]"
        >
          Saldo awal (Rp)
        </label>
        <input
          id="initialBalance"
          name="initialBalance"
          type="number"
          inputMode="numeric"
          step="1"
          defaultValue={settings.initial_balance}
          required
          onChange={() => setClientError("")}
          className="min-h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-[var(--ink)] outline-none transition focus:border-[var(--forest)]"
          placeholder="Contoh: 5000000"
        />
        <p className="text-xs text-[var(--muted)]">
          Masukkan angka Rupiah tanpa desimal. Nilai negatif diperbolehkan.
        </p>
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
        className="min-h-12 w-full rounded-2xl bg-[var(--forest)] px-5 font-semibold text-white transition hover:bg-[#194b38] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Menyimpan..." : "Simpan perubahan"}
      </button>
    </form>
  );
}
