"use client";

import { Delete } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

const MAX_PIN_LENGTH = 64;

export function LoginForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function appendDigit(digit: string) {
    setError("");
    setPin((current) =>
      current.length < MAX_PIN_LENGTH ? `${current}${digit}` : current,
    );
  }

  function removeLastDigit() {
    setError("");
    setPin((current) => current.slice(0, -1));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !/^\d{1,64}$/.test(pin)) {
      setError("Masukkan PIN angka terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    let response: Response;
    try {
      response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
      setIsSubmitting(false);
      return;
    }

    if (!response.ok) {
      setError(
        response.status === 401
          ? "PIN tidak benar. Silakan coba lagi."
          : "Login gagal. Periksa konfigurasi server.",
      );
      setIsSubmitting(false);
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label htmlFor="pin" className="block text-sm font-semibold text-[var(--ink)]">
        PIN
      </label>
      <input
        id="pin"
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={MAX_PIN_LENGTH}
        value={pin}
        onChange={(event) => {
          setError("");
          setPin(event.currentTarget.value.replace(/\D/g, "").slice(0, MAX_PIN_LENGTH));
        }}
        aria-describedby={error ? "pin-error" : undefined}
        aria-invalid={Boolean(error)}
        className="h-14 w-full rounded-2xl border border-black/10 bg-white px-4 text-center text-xl tracking-[0.5em] text-[var(--forest)] outline-none transition focus:border-[var(--forest)]"
        placeholder="••••••"
        required
      />

      <div className="grid grid-cols-3 gap-3" aria-label="Keypad PIN">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "delete"].map(
          (key, index) =>
            key === "" ? (
              <span key={`empty-${index}`} aria-hidden="true" />
            ) : key === "delete" ? (
              <button
                key={key}
                type="button"
                onClick={removeLastDigit}
                aria-label="Hapus satu angka"
                className="grid min-h-12 place-items-center rounded-2xl bg-[var(--cream)] text-[var(--forest)] transition hover:bg-[var(--gold)] focus-visible:outline-offset-2"
              >
                <Delete aria-hidden="true" size={19} />
              </button>
            ) : (
              <button
                key={key}
                type="button"
                onClick={() => appendDigit(key)}
                disabled={isSubmitting}
                className="min-h-12 rounded-2xl bg-[var(--cream)] font-semibold text-[var(--forest)] transition hover:bg-[var(--gold)] disabled:opacity-50"
              >
                {key}
              </button>
            ),
        )}
      </div>

      {error && (
        <p id="pin-error" role="alert" className="text-sm text-[var(--terracotta)]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-12 w-full rounded-2xl bg-[var(--forest)] px-4 font-semibold text-white transition hover:bg-[#194b38] disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
