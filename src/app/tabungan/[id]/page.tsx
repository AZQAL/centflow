import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteSavingsDepositButton } from "@/components/delete-savings-deposit-button";
import { DeleteSavingsGoalButton } from "@/components/delete-savings-goal-button";
import { SavingsDepositForm } from "@/components/savings-deposit-form";
import { getSavingsGoal } from "@/lib/savings-data";
import { getJakartaDateTimeLocal } from "@/lib/datetime";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const depositDateFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

type SavingsGoalDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SavingsGoalDetailPage({
  params,
}: SavingsGoalDetailPageProps) {
  const { id } = await params;
  const goal = await getSavingsGoal(id);

  if (!goal) {
    notFound();
  }

  const achieved = goal.progress >= goal.targetValue;
  const progressWidth = Math.min(100, goal.percent);

  return (
    <div className="space-y-8">
      <Link
        href="/tabungan"
        className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--forest)] hover:bg-white/70"
      >
        Kembali ke tabungan
      </Link>

      <section className="rounded-[1.75rem] bg-[var(--forest)] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 text-sm text-white/70">Target tabungan</p>
            <h1 className="break-words font-display text-3xl font-semibold">
              {goal.name}
            </h1>
            {goal.note && (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-white/70">
                {goal.note}
              </p>
            )}
          </div>
          {achieved && (
            <span className="rounded-full bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[var(--forest)]">
              Tercapai
            </span>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
          <p className="font-display text-3xl font-semibold">
            {rupiahFormatter.format(goal.progress)}
          </p>
          <p className="text-sm text-white/70">
            dari {rupiahFormatter.format(goal.targetValue)}
          </p>
        </div>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full bg-white/15"
          role="progressbar"
          aria-label={`Progres ${goal.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.floor(goal.percent))}
        >
          <div
            className="h-full rounded-full bg-[var(--gold)]"
            style={{ width: `${progressWidth}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-white/70">
          {goal.percent.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%
          {" "}tercapai
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
        <div className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
          <h2 className="mb-5 font-display text-xl font-semibold text-[var(--forest)]">
            Catat setoran
          </h2>
          <SavingsDepositForm
            goalId={goal.id}
            defaultDepositedAt={getJakartaDateTimeLocal()}
          />
          <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">
            Setoran dicatat terpisah dan tidak mengurangi saldo dompet utama.
          </p>
        </div>

        <aside className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
            Pengelolaan tabungan
          </h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/tabungan/${goal.id}/edit`}
              className="inline-flex min-h-11 items-center rounded-xl bg-[var(--cream)] px-4 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--gold)]"
            >
              Edit tabungan
            </Link>
            <DeleteSavingsGoalButton goalId={goal.id} />
          </div>
        </aside>
      </section>

      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
          Riwayat setoran
        </h2>
        {goal.deposits.length === 0 ? (
          <p className="mt-5 rounded-2xl bg-[var(--cream)] px-4 py-6 text-center text-sm text-[var(--muted)]">
            Belum ada setoran. Setoran pertama akan muncul di sini.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-black/5">
            {goal.deposits.map((deposit) => (
              <li
                key={deposit.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-2 last:pb-2"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--forest)]">
                    +{rupiahFormatter.format(deposit.amount)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {depositDateFormatter.format(new Date(deposit.deposited_at))}
                  </p>
                  {deposit.note && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--ink)]">
                      {deposit.note}
                    </p>
                  )}
                </div>
                <DeleteSavingsDepositButton
                  goalId={goal.id}
                  depositId={deposit.id}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
