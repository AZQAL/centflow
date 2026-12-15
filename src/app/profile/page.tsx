import { ProfileForm } from "@/components/profile-form";
import { getProfileSettings } from "@/lib/profile-settings";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default async function ProfilePage() {
  const settings = await getProfileSettings();

  return (
    <div className="space-y-8">
      <header>
        <p className="mb-2 text-sm font-medium text-[var(--muted)]">
          Pengaturan akun pribadi
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--forest)] sm:text-4xl">
          Profil
        </h1>
      </header>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(16rem,0.7fr)]">
        <div className="rounded-[1.75rem] bg-[var(--paper)] p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-[var(--forest)]">
            Informasi pribadi
          </h2>
          <p className="mb-6 mt-2 text-sm text-[var(--muted)]">
            Atur nama tampilan dan saldo awal CentFlow.
          </p>
          <ProfileForm settings={settings} />
        </div>

        <aside className="rounded-[1.75rem] bg-[var(--forest)] p-6 text-white sm:p-8">
          <p className="text-sm text-white/70">Saldo awal</p>
          <p className="mt-4 break-words font-display text-3xl font-semibold">
            {rupiahFormatter.format(settings.initial_balance)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/65">
            Nilai ini menjadi titik awal perhitungan saldo CentFlow.
          </p>
        </aside>
      </section>
    </div>
  );
}
