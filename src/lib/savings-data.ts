import "server-only";

import { requireSession } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DEPOSITS_BATCH_SIZE = 1000;
const MAX_PARALLEL_BATCHES = 5;

function loadDepositBatch(goalIds: string[], start: number) {
  return supabaseAdmin
    .from("savings_deposits")
    .select("id, goal_id, amount, note, deposited_at, created_at")
    .in("goal_id", goalIds)
    .order("deposited_at", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + DEPOSITS_BATCH_SIZE - 1);
}

async function getDepositsForGoals(goalIds: string[]) {
  if (goalIds.length === 0) {
    return [];
  }

  const { count, error: countError } = await supabaseAdmin
    .from("savings_deposits")
    .select("id", { count: "exact", head: true })
    .in("goal_id", goalIds);

  if (countError) {
    console.error("Failed to count savings deposits.", countError);
    throw new Error("Jumlah setoran gagal dimuat dari database.");
  }
  if (count === null) {
    throw new Error("Jumlah setoran tidak dapat dipastikan dari database.");
  }

  const pageCount = Math.ceil(count / DEPOSITS_BATCH_SIZE);
  const deposits: Awaited<ReturnType<typeof loadDepositBatch>>["data"] = [];

  for (
    let firstPage = 0;
    firstPage < pageCount;
    firstPage += MAX_PARALLEL_BATCHES
  ) {
    const pageNumbers = Array.from(
      { length: Math.min(MAX_PARALLEL_BATCHES, pageCount - firstPage) },
      (_, index) => firstPage + index,
    );
    const batches = await Promise.all(
      pageNumbers.map((pageNumber) =>
        loadDepositBatch(goalIds, pageNumber * DEPOSITS_BATCH_SIZE),
      ),
    );

    for (const batch of batches) {
      if (batch.error) {
        console.error("Failed to load savings deposits.", batch.error);
        throw new Error("Setoran tabungan gagal dimuat dari database.");
      }
      deposits.push(...batch.data);
    }
  }

  return deposits;
}

function toPositiveBigInt(value: number, label: string): bigint {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${label} tidak valid atau di luar rentang yang didukung.`);
  }
  return BigInt(value);
}

export async function getSavingsGoals() {
  await requireSession();

  const { data: goals, error: goalsError } = await supabaseAdmin
    .from("savings_goals")
    .select("id, name, target, note, created_at, updated_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (goalsError) {
    console.error("Failed to load savings goals.", goalsError);
    throw new Error("Daftar tabungan gagal dimuat dari database.");
  }

  if (goals.length === 0) {
    return [];
  }

  const goalIds = goals.map((goal) => goal.id);
  const deposits = await getDepositsForGoals(goalIds);

  const progressByGoal = new Map<string, bigint>();
  for (const deposit of deposits) {
    const amount = toPositiveBigInt(deposit.amount, "Nominal setoran");
    progressByGoal.set(
      deposit.goal_id,
      (progressByGoal.get(deposit.goal_id) ?? BigInt(0)) + amount,
    );
  }

  return goals.map((goal) => {
    const target = toPositiveBigInt(goal.target, "Target tabungan");
    const progress = progressByGoal.get(goal.id) ?? BigInt(0);
    const percent = Number((progress * BigInt(10000)) / target) / 100;

    return { ...goal, targetValue: target, progress, percent };
  });
}

export async function getSavingsGoal(goalId: string) {
  await requireSession();

  if (!uuidPattern.test(goalId)) {
    return null;
  }

  const { data: goal, error: goalError } = await supabaseAdmin
    .from("savings_goals")
    .select("id, name, target, note, created_at, updated_at")
    .eq("id", goalId)
    .maybeSingle();

  if (goalError) {
    console.error("Failed to load savings goal.", goalError);
    throw new Error("Detail tabungan gagal dimuat dari database.");
  }

  if (!goal) {
    return null;
  }

  const deposits = await getDepositsForGoals([goalId]);

  const target = toPositiveBigInt(goal.target, "Target tabungan");
  const progress = deposits.reduce(
    (total, deposit) =>
      total + toPositiveBigInt(deposit.amount, "Nominal setoran"),
    BigInt(0),
  );
  const percent = Number((progress * BigInt(10000)) / target) / 100;

  return { ...goal, targetValue: target, progress, percent, deposits };
}
