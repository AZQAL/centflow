import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-11rem)] max-w-md items-center">
      <section className="w-full rounded-[2rem] bg-[var(--paper)] p-6 shadow-[0_24px_70px_rgba(18,57,43,0.08)] sm:p-9">
        <div className="mb-8">
          <div className="mb-6 grid size-12 place-items-center rounded-2xl bg-[var(--forest)] text-[var(--gold)]">
            <span className="font-display text-2xl font-bold">C</span>
          </div>
          <p className="mb-2 text-sm font-medium text-[var(--muted)]">
            Catatan keuangan pribadimu
          </p>
          <h1 className="font-display text-3xl font-semibold text-[var(--forest)]">
            Selamat datang
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Masukkan PIN untuk membuka CentFlow.
          </p>
        </div>
        <LoginForm />
      </section>
    </div>
  );
}
