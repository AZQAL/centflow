import Link from "next/link";
import { getSavingsGoals } from "@/lib/savings-data";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default async function SavingsPage() {
  const goals = await getSavingsGoals();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--muted)]">
            Sisihkan uang untuk hal yang penting
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--forest)] sm:text-4xl">
            Tabungan
          </h1>
        </div>
        <Link
          href="/tabungan/baru"
          className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[var(--forest)] px-5 text-sm font-semibold text-white transition hover:bg-[#194b38]"
        >
          + Tabungan Baru
        </Link>
      </header>

      {goals.length === 0 ? (
        <section className="rounded-[1.75rem] bg-[var(--paper)] px-6 py-12 text-center sm:px-8">
          <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
            Mulai target tabungan pertamamu
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
            Buat target dan catat setoran untuk melihat progresnya. Setoran
            tabungan tidak mengubah saldo dompet utama.
          </p>
          <Link
            href="/tabungan/baru"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-[var(--gold)] px-5 font-semibold text-[var(--forest)]"
          >
            + Tabungan Baru
          </Link>
        </section>
      ) : (
        <section
          aria-label="Daftar target tabungan"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {goals.map((goal) => {
            const achieved = goal.progress >= goal.targetValue;
            const progressWidth = Math.min(100, goal.percent);

            return (
              <article
                key={goal.id}
                className="flex min-h-64 flex-col rounded-[1.75rem] bg-[var(--paper)] p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 break-words font-display text-xl font-semibold text-[var(--forest)]">
                    {goal.name}
                  </h2>
                  {achieved && (
                    <span className="shrink-0 rounded-full bg-[var(--gold)]/25 px-3 py-1 text-xs font-semibold text-[var(--forest)]">
                      Tercapai
                    </span>
                  )}
                </div>
                {goal.note && (
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">
                    {goal.note}
                  </p>
                )}
                <div className="mt-auto pt-6">
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-[var(--forest)]">
                      {rupiahFormatter.format(goal.progress)}
                    </p>
                    <p className="text-right text-xs text-[var(--muted)]">
                      dari {rupiahFormatter.format(goal.targetValue)}
                    </p>
                  </div>
                  <div
                    className="h-3 overflow-hidden rounded-full bg-[var(--cream)]"
                    role="progressbar"
                    aria-label={`Progres ${goal.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(100, Math.floor(goal.percent))}
                  >
                    <div
                      className="h-full rounded-full bg-[var(--gold)] transition-[width]"
                      style={{ width: `${progressWidth}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[var(--muted)]">
                      {goal.percent.toLocaleString("id-ID", {
                        maximumFractionDigits: 2,
                      })}
                      % tercapai
                    </p>
                    <Link
                      href={`/tabungan/${goal.id}`}
                      className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[var(--forest)] hover:bg-[var(--cream)]"
                    >
                      Lihat detail
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
