"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth-server";
import { parseJakartaDateTimeLocal } from "@/lib/datetime";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { SavingsActionState } from "@/lib/savings-types";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parsePositiveAmount(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }

  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

function optionalNote(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

type ParsedSavingsGoal =
  | {
      valid: true;
      value: { name: string; target: number; note: string | null };
    }
  | { valid: false; error: string };

function readGoalForm(formData: FormData): ParsedSavingsGoal {
  const nameValue = formData.get("name");
  const target = parsePositiveAmount(formData.get("target"));

  if (typeof nameValue !== "string" || !nameValue.trim()) {
    return { valid: false, error: "Nama tabungan wajib diisi." };
  }
  if (!target) {
    return {
      valid: false,
      error: "Target harus berupa angka bulat lebih besar dari nol.",
    };
  }

  const noteValue = formData.get("note");
  if (noteValue !== null && typeof noteValue !== "string") {
    return { valid: false, error: "Catatan tabungan tidak valid." };
  }

  return {
    valid: true,
    value: {
      name: nameValue.trim(),
      target,
      note: optionalNote(noteValue),
    },
  };
}

export async function saveSavingsGoal(
  _previousState: SavingsActionState,
  formData: FormData,
): Promise<SavingsActionState> {
  await requireSession();

  const parsedGoal = readGoalForm(formData);
  if (!parsedGoal.valid) {
    return { status: "error", message: parsedGoal.error };
  }
  const goal = parsedGoal.value;

  const goalId = formData.get("goalId");
  if (goalId !== null && (typeof goalId !== "string" || !uuidPattern.test(goalId))) {
    return { status: "error", message: "ID tabungan tidak valid." };
  }

  if (typeof goalId === "string") {
    const { data, error } = await supabaseAdmin
      .from("savings_goals")
      .update(goal)
      .eq("id", goalId)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Failed to update savings goal.", error);
      return { status: "error", message: "Tabungan gagal diperbarui." };
    }
    if (!data) {
      return { status: "error", message: "Tabungan tidak ditemukan." };
    }

    revalidatePath("/tabungan");
    revalidatePath(`/tabungan/${goalId}`);
    return {
      status: "success",
      message: "Tabungan berhasil diperbarui.",
      redirectTo: `/tabungan/${goalId}`,
    };
  }

  const { data, error } = await supabaseAdmin
    .from("savings_goals")
    .insert(goal)
    .select("id")
    .single();

  if (error) {
    console.error("Failed to create savings goal.", error);
    return { status: "error", message: "Tabungan gagal dibuat." };
  }

  revalidatePath("/tabungan");
  return {
    status: "success",
    message: "Tabungan berhasil dibuat.",
    redirectTo: `/tabungan/${data.id}`,
  };
}

export async function deleteSavingsGoal(
  _previousState: SavingsActionState,
  formData: FormData,
): Promise<SavingsActionState> {
  await requireSession();

  const goalId = formData.get("goalId");
  if (typeof goalId !== "string" || !uuidPattern.test(goalId)) {
    return { status: "error", message: "ID tabungan tidak valid." };
  }

  const { data, error } = await supabaseAdmin
    .from("savings_goals")
    .delete()
    .eq("id", goalId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Failed to delete savings goal.", error);
    return { status: "error", message: "Tabungan gagal dihapus." };
  }
  if (!data) {
    return { status: "error", message: "Tabungan tidak ditemukan." };
  }

  revalidatePath("/tabungan");
  return {
    status: "success",
    message: "Tabungan dan seluruh setorannya berhasil dihapus.",
    redirectTo: "/tabungan",
  };
}

export async function createSavingsDeposit(
  _previousState: SavingsActionState,
  formData: FormData,
): Promise<SavingsActionState> {
  await requireSession();

  const goalId = formData.get("goalId");
  const amount = parsePositiveAmount(formData.get("amount"));
  const depositedAtValue = formData.get("depositedAt");
  const noteValue = formData.get("note");

  if (typeof goalId !== "string" || !uuidPattern.test(goalId)) {
    return { status: "error", message: "ID tabungan tidak valid." };
  }
  if (!amount) {
    return { status: "error", message: "Nominal setoran harus lebih besar dari nol." };
  }
  if (typeof depositedAtValue !== "string") {
    return { status: "error", message: "Tanggal setoran wajib diisi." };
  }
  if (noteValue !== null && typeof noteValue !== "string") {
    return { status: "error", message: "Catatan setoran tidak valid." };
  }

  const depositedAt = parseJakartaDateTimeLocal(depositedAtValue);
  if (!depositedAt) {
    return { status: "error", message: "Tanggal setoran tidak valid." };
  }

  const { error } = await supabaseAdmin.from("savings_deposits").insert({
    goal_id: goalId,
    amount,
    note: optionalNote(noteValue),
    deposited_at: depositedAt.toISOString(),
  });

  if (error) {
    console.error("Failed to create savings deposit.", error);
    return { status: "error", message: "Setoran gagal disimpan." };
  }

  revalidatePath("/tabungan");
  revalidatePath(`/tabungan/${goalId}`);
  return { status: "success", message: "Setoran berhasil dicatat." };
}

export async function deleteSavingsDeposit(
  _previousState: SavingsActionState,
  formData: FormData,
): Promise<SavingsActionState> {
  await requireSession();

  const goalId = formData.get("goalId");
  const depositId = formData.get("depositId");
  if (
    typeof goalId !== "string" ||
    !uuidPattern.test(goalId) ||
    typeof depositId !== "string" ||
    !uuidPattern.test(depositId)
  ) {
    return { status: "error", message: "Setoran yang dipilih tidak valid." };
  }

  const { data, error } = await supabaseAdmin
    .from("savings_deposits")
    .delete()
    .eq("id", depositId)
    .eq("goal_id", goalId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Failed to delete savings deposit.", error);
    return { status: "error", message: "Setoran gagal dihapus." };
  }
  if (!data) {
    return { status: "error", message: "Setoran tidak ditemukan." };
  }

  revalidatePath("/tabungan");
  revalidatePath(`/tabungan/${goalId}`);
  return { status: "success", message: "Setoran berhasil dihapus." };
}
