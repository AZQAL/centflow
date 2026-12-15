export default function SavingsLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat tabungan">
      <div className="h-10 w-48 animate-pulse rounded-xl bg-black/10" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-56 animate-pulse rounded-[1.75rem] bg-white/70"
          />
        ))}
      </div>
      <p className="sr-only">Memuat daftar tabungan...</p>
    </div>
  );
}
