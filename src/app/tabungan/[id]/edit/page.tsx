import Link from "next/link";
import { notFound } from "next/navigation";
import { SavingsGoalForm } from "@/components/savings-goal-form";
import { getSavingsGoal } from "@/lib/savings-data";

type EditSavingsGoalPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditSavingsGoalPage({
  params,
}: EditSavingsGoalPageProps) {
  const { id } = await params;
  const goal = await getSavingsGoal(id);

  if (!goal) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href={`/tabungan/${goal.id}`}
        className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--forest)] hover:bg-white/70"
      >
        Kembali ke detail
      </Link>
      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
        <p className="mb-2 text-sm font-medium text-[var(--muted)]">
          Perbarui nama, target, atau catatan
        </p>
        <h1 className="mb-6 font-display text-3xl font-semibold text-[var(--forest)]">
          Edit tabungan
        </h1>
        <SavingsGoalForm
          goalId={goal.id}
          name={goal.name}
          target={goal.target}
          note={goal.note}
        />
      </section>
    </div>
  );
}
