"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-types";
import { requireSession } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function saveProfileSettings(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession();

  const displayNameValue = formData.get("displayName");
  const initialBalanceValue = formData.get("initialBalance");

  if (
    typeof displayNameValue !== "string" ||
    typeof initialBalanceValue !== "string"
  ) {
    return {
      status: "error",
      message: "Nama tampilan dan saldo awal wajib diisi.",
    };
  }

  const displayName = displayNameValue.trim();
  if (!displayName) {
    return { status: "error", message: "Nama tampilan wajib diisi." };
  }

  if (!/^-?\d+$/.test(initialBalanceValue)) {
    return {
      status: "error",
      message: "Saldo awal harus berupa bilangan bulat dalam Rupiah.",
    };
  }

  const initialBalance = Number(initialBalanceValue);
  if (!Number.isSafeInteger(initialBalance)) {
    return {
      status: "error",
      message: "Saldo awal berada di luar rentang angka yang didukung.",
    };
  }

  const { error } = await supabaseAdmin.from("settings").upsert(
    {
      id: 1,
      initial_balance: initialBalance,
      display_name: displayName,
    },
    { onConflict: "id" },
  );

  if (error) {
    console.error("Failed to save profile settings.", error);
    return {
      status: "error",
      message: "Profil gagal disimpan. Periksa koneksi database lalu coba lagi.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/");

  return { status: "success", message: "Profil berhasil disimpan." };
}
