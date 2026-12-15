import { getMonthlyReport } from "@/lib/monthly-report";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatMonth(month: string): string {
  return monthFormatter.format(new Date(`${month}-01T12:00:00Z`));
}

export default async function DownloadPage() {
  const report = await getMonthlyReport();
  const summaries = [...report.summaries].reverse();

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--muted)]">
            Rekap saldo dan ekspor transaksi
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--forest)] sm:text-4xl">
            Rekap bulanan
          </h1>
        </div>
        <a
          href="/api/export/csv"
          className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-[var(--forest)] px-5 text-sm font-semibold text-white transition hover:bg-[#194b38]"
        >
          Unduh semua bulan
        </a>
      </header>

      <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
          Saldo berjalan
        </h2>
        <p className="mb-5 mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Saldo awal setiap bulan mengikuti saldo akhir bulan sebelumnya.
          Nilai dihitung dari saldo awal profil dan transaksi.
        </p>

        {report.transactions.length === 0 && (
          <p className="mb-5 rounded-2xl bg-[var(--cream)] px-4 py-4 text-sm text-[var(--muted)]">
            Belum ada transaksi. Rekap akan diperbarui saat transaksi dicatat.
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-xs text-[var(--muted)]">
                <th scope="col" className="pb-3 pr-4 font-medium">
                  Bulan
                </th>
                <th scope="col" className="pb-3 px-3 text-right font-medium">
                  Saldo awal
                </th>
                <th scope="col" className="pb-3 px-3 text-right font-medium">
                  Pemasukan
                </th>
                <th scope="col" className="pb-3 px-3 text-right font-medium">
                  Pengeluaran
                </th>
                <th scope="col" className="pb-3 px-3 text-right font-medium">
                  Selisih
                </th>
                <th scope="col" className="pb-3 px-3 text-right font-medium">
                  Saldo akhir
                </th>
                <th scope="col" className="pb-3 pl-4 text-right font-medium">
                  Ekspor
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {summaries.map((summary) => (
                <tr key={summary.month}>
                  <th
                    scope="row"
                    className="whitespace-nowrap py-4 pr-4 font-semibold capitalize text-[var(--forest)]"
                  >
                    {formatMonth(summary.month)}
                  </th>
                  <td className="whitespace-nowrap px-3 py-4 text-right text-[var(--ink)]">
                    {rupiahFormatter.format(summary.openingBalance)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-right text-[var(--forest)]">
                    {rupiahFormatter.format(summary.income)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-right text-[var(--terracotta)]">
                    {rupiahFormatter.format(summary.expense)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-right text-[var(--ink)]">
                    {rupiahFormatter.format(summary.difference)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-right font-semibold text-[var(--forest)]">
                    {rupiahFormatter.format(summary.closingBalance)}
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <a
                      href={`/api/export/csv?month=${encodeURIComponent(summary.month)}`}
                      className="inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-[var(--forest)] hover:bg-[var(--cream)]"
                    >
                      Unduh CSV
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
