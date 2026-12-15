export default function SavingsGoalLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat detail tabungan">
      <div className="h-56 animate-pulse rounded-[1.75rem] bg-[var(--forest)]/15" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-[1.75rem] bg-white/70" />
        <div className="h-80 animate-pulse rounded-[1.75rem] bg-white/70" />
      </div>
      <p className="sr-only">Memuat detail dan setoran tabungan...</p>
    </div>
  );
}
