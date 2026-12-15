export function SectionPlaceholder({ title }: { title: string }) {
  return (
    <section className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
      <p className="mb-2 text-sm font-medium text-[var(--muted)]">
        CentFlow
      </p>
      <h1 className="font-display text-3xl font-semibold text-[var(--forest)]">
        {title}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
        Bagian ini akan dibangun pada tahap implementasi berikutnya.
      </p>
    </section>
  );
}
