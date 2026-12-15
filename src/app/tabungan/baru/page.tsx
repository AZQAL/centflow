import Link from "next/link";
import { SavingsGoalForm } from "@/components/savings-goal-form";

export default function NewSavingsGoalPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/tabungan"
        className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--forest)] hover:bg-white/70"
      >
        Kembali ke tabungan
      </Link>
      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
        <p className="mb-2 text-sm font-medium text-[var(--muted)]">
          Tentukan target yang ingin dicapai
        </p>
        <h1 className="mb-6 font-display text-3xl font-semibold text-[var(--forest)]">
          Tabungan baru
        </h1>
        <SavingsGoalForm />
      </section>
    </div>
  );
}
