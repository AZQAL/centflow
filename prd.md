# PRD — CentFlow

**Versi:** 1.0 · **Platform:** Web responsif (Android/mobile & desktop) · **Pengguna:** 1 orang (pribadi)

## 1. Ringkasan
CentFlow adalah web catatan keuangan pribadi. Pengguna masuk dengan PIN, mencatat pemasukan dan pengeluaran beserta kategori, melihat ringkasan lewat grafik, dan mengunduh rekap bulanan sebagai CSV. Saldo bukan hasil sinkronisasi dompet digital/bank; saldo awal diinput manual sebagai angka.

## 2. Tujuan & Non-Tujuan
**Tujuan:** pencatatan cepat (≤ 10 detik per transaksi), gambaran keuangan jelas dalam sekali lihat, data bisa diekspor.
**Non-tujuan (v1):** multi-user, integrasi bank/e-wallet, anggaran/budgeting, multi-mata uang, lampiran struk.

## 3. Tech Stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres) · Recharts · lucide-react.
Akses database **hanya dari server** (Server Actions / Route Handler) memakai `SUPABASE_SERVICE_ROLE_KEY`. RLS aktif tanpa policy sehingga anon key tidak bisa membaca data.

## 4. Fitur
| # | Fitur | Kebutuhan | Kriteria penerimaan |
|---|-------|-----------|---------------------|
| F1 | Login PIN | PIN dibaca dari `PIN_LOGIN` di `.env`. Keypad angka (mobile) dan keyboard (desktop). Sesi cookie httpOnly bertanda tangan HMAC, berlaku 30 hari. | PIN benar → masuk; salah → pesan error; semua halaman & API tanpa sesi diarahkan ke `/login`. Mengubah PIN cukup edit `.env` dan restart. |
| F2 | Input saldo | Halaman Profil: saldo awal (angka) dan nama tampilan. Saldo total = saldo awal + Σ pemasukan − Σ pengeluaran. | Mengubah saldo awal langsung mengubah saldo di dashboard dan rekap. |
| F3 | Dashboard | Kartu saldo, pemasukan/pengeluaran bulan ini, bar chart pengeluaran harian, donut chart per kategori, bar chart pemasukan vs pengeluaran 6 bulan, aktivitas terbaru. | Data sesuai transaksi; kosong ditampilkan dengan pesan, bukan error. |
| F4 | Pencatatan | Form: jenis (pemasukan/pengeluaran), jumlah (format ribuan), kategori, catatan opsional, tanggal & waktu (default sekarang). Hapus transaksi dengan konfirmasi 2 langkah. | Validasi jumlah > 0 dan kategori wajib, dicek di client dan server. |
| F5 | Transaksi terbaru | Daftar dikelompokkan per hari, terurut tanggal-waktu terbaru, filter per bulan. | Zona waktu Asia/Jakarta. |
| F6 | Rekap bulanan | Per bulan: saldo awal, pemasukan, pengeluaran, selisih, saldo akhir (berjalan). | Saldo awal bulan = saldo akhir bulan sebelumnya. |
| F7 | Download CSV | Per bulan atau semua bulan. Berisi daftar transaksi + ringkasan rekap. UTF-8 dengan BOM agar terbuka rapi di Excel. | File `centflow-YYYY-MM.csv` terunduh; butuh sesi login. |

## 5. Navigasi & Layout
- **Mobile (< 768px):** navbar bawah tetap dengan 4 item berurutan: **Transaksi · Home · Download CSV · Profil**. Item aktif ditandai lingkaran emas yang terangkat, mengikuti gaya referensi (Finora Finance UI Kit). Memakai safe-area iOS/Android.
- **Desktop (≥ 768px):** sidebar kiri hijau tua dengan item yang sama; konten maksimal 1152px; dashboard 2–3 kolom.
- **Gaya visual:** hijau hutan `#12392b`, krem `#f4efe3`, emas `#e8b53a`, terakota `#c8553d` untuk pengeluaran. Judul & angka memakai Fraunces (serif), isi memakai DM Sans. Sudut membulat besar, kartu krem di atas latar gading.

## 6. Model Data
```
transactions(id uuid pk, type 'income'|'expense', amount bigint > 0, category text,
             note text null, occurred_at timestamptz, created_at timestamptz)
settings(id = 1 pk, initial_balance bigint, display_name text)
```
Kategori pengeluaran: Makan & Minuman, Transport, Belanja, Tagihan, Hiburan, Kesehatan, Pendidikan, Lainnya.
Kategori pemasukan: Gaji, Bonus, Usaha, Hadiah, Lainnya.

## 7. Keamanan
- PIN hanya ada di server (`.env`), dibandingkan dengan constant-time compare.
- Cookie `httpOnly`, `sameSite=lax`, `secure` di production. Middleware memverifikasi tiap request; setiap Server Action & API memverifikasi ulang.
- Service role key tidak pernah dikirim ke browser.
- Catatan: PIN pendek rentan ditebak. Disarankan 6+ digit, deploy di HTTPS, dan (v2) tambahkan rate-limit/lockout.

## 8. Non-Fungsional
Mobile-first, target tap ≥ 44px, kontras teks AA, fokus keyboard terlihat, `prefers-reduced-motion` dihormati. Halaman utama memuat < 2 detik untuk ≤ 10.000 transaksi.

## 9. Setup
1. `npm install`
2. Salin `.env.example` → `.env.local`, isi `PIN_LOGIN`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
3. Jalankan `supabase/schema.sql` di Supabase → SQL Editor.
4. `npm run dev` → buka `http://localhost:3000`.

## 10. Rencana Lanjutan (v2)
Anggaran per kategori, transaksi berulang, edit transaksi, kategori kustom, rate-limit login, PWA/installable, ekspor PDF.
