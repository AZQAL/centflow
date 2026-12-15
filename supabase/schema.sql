-- Tabel transaksi dengan nilai, kategori, waktu kejadian, dan waktu pencatatan.
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null
    constraint transactions_type_check
    check (type in ('income', 'expense')),
  amount bigint not null
    constraint transactions_amount_check
    check (amount > 0),
  category text not null,
  note text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint transactions_category_by_type_check
    check (
      (type = 'expense' and category in (
        'Makan & Minuman',
        'Transport',
        'Belanja',
        'Tagihan',
        'Hiburan',
        'Kesehatan',
        'Pendidikan',
        'Lainnya'
      ))
      or
      (type = 'income' and category in (
        'Gaji',
        'Bonus',
        'Usaha',
        'Hadiah',
        'Lainnya'
      ))
    )
);

-- Tabel pengaturan tunggal untuk saldo awal dan nama tampilan.
create table if not exists public.settings (
  id smallint primary key default 1
    constraint settings_singleton_id_check
    check (id = 1),
  initial_balance bigint not null default 0,
  display_name text not null default ''
);

-- Tabel target tabungan dengan nominal target positif dan waktu pembaruan.
create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  target bigint not null
    constraint savings_goals_target_check
    check (target > 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tabel setoran; setoran terhapus otomatis saat target tabungan dihapus.
create table if not exists public.savings_deposits (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null
    references public.savings_goals (id)
    on delete cascade,
  amount bigint not null
    constraint savings_deposits_amount_check
    check (amount > 0),
  note text,
  deposited_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Indeks untuk daftar setoran per target, dari waktu terbaru.
create index if not exists savings_deposits_goal_deposited_at_idx
  on public.savings_deposits (goal_id, deposited_at desc);

-- Indeks untuk daftar transaksi dan ringkasan berdasarkan waktu kejadian.
create index if not exists transactions_occurred_at_idx
  on public.transactions (occurred_at desc);

-- Perbarui updated_at secara otomatis setiap target tabungan diedit.
create or replace function public.set_savings_goal_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists savings_goals_set_updated_at on public.savings_goals;
create trigger savings_goals_set_updated_at
before update on public.savings_goals
for each row
execute function public.set_savings_goal_updated_at();

-- Aktifkan RLS pada seluruh tabel aplikasi; tidak ada policy yang dibuat.
alter table public.transactions enable row level security;
alter table public.settings enable row level security;
alter table public.savings_goals enable row level security;
alter table public.savings_deposits enable row level security;
