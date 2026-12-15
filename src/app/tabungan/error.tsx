"use client";

export default function SavingsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="rounded-[1.75rem] bg-[var(--paper)] px-6 py-12 text-center"
    >
      <h1 className="font-display text-2xl font-semibold text-[var(--forest)]">
        Tabungan tidak dapat dimuat
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Terjadi kendala saat mengambil data. Coba muat ulang bagian ini.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 min-h-11 rounded-xl bg-[var(--forest)] px-4 font-semibold text-white"
      >
        Coba lagi
      </button>
    </section>
  );
}
