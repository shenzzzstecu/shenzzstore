-- =============================================================================
-- SHENZZSTORE - Skema Database Supabase (Fase 2)
-- =============================================================================
-- Cara pakai: buka project Supabase kamu -> SQL Editor -> New query -> paste
-- SELURUH isi file ini -> Run. Aman dijalankan ulang (pakai "if not exists" /
-- "on conflict" di titik-titik penting).
--
-- Lihat supabase/SETUP.md untuk panduan langkah demi langkah dari HP Android.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. ENUM
-- -----------------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum (
      'MENUNGGU_PEMBAYARAN',
      'MENUNGGU_VERIFIKASI',
      'PEMBAYARAN_DIKONFIRMASI',
      'MENUNGGU_RESPON_PENJUAL',
      'PESANAN_DIPROSES',
      'PESANAN_SELESAI'
    );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'service_type') then
    create type public.service_type as enum ('robux', 'cinematic');
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 2. TABEL
-- -----------------------------------------------------------------------------

-- Akun admin (owner). Baris di sini HANYA boleh ditambahkan lewat SQL Editor /
-- Table Editor Supabase (lihat SETUP.md) - tidak ada form publik untuk ini,
-- sehingga tidak ada password admin yang tertanam di kode frontend.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Pengaturan toko - satu baris saja (singleton), diedit owner lewat dashboard.
create table if not exists public.store_settings (
  id boolean primary key default true,
  store_name text not null default 'SHENZZSTORE',
  dana_number text,
  dana_account_name text,
  store_info text,
  whatsapp_number text not null default '6289526067787',
  updated_at timestamptz not null default now(),
  constraint store_settings_singleton check (id)
);

-- Katalog harga Robux. Nominal awal diisi sesuai permintaan - JANGAN diubah
-- lewat migrasi lain, hanya lewat dashboard owner pada fase berikutnya.
create table if not exists public.robux_prices (
  id uuid primary key default gen_random_uuid(),
  tier text not null check (tier in ('kelipatan_50', 'kelipatan_500')),
  amount integer not null check (amount > 0),
  price numeric(12, 2) not null check (price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (amount, tier)
);

-- Paket jasa Cinematic - owner yang mengisi lewat dashboard (fase berikutnya).
create table if not exists public.cinematic_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(12, 2),
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Pesanan (Robux maupun Cinematic).
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique,
  buyer_name text not null,
  roblox_username text not null,
  service_type public.service_type not null,
  robux_amount integer,
  cinematic_package_id uuid references public.cinematic_packages (id),
  total_price numeric(12, 2),
  price_confirmed boolean not null default false,
  notes text,
  payment_proof_url text,
  status public.order_status not null default 'MENUNGGU_PEMBAYARAN',
  admin_note_for_buyer text,
  cinematic_queue_position integer,
  cinematic_estimate text,
  confirmed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint order_service_fields_check check (
    (service_type = 'robux' and robux_amount is not null and cinematic_package_id is null)
    or
    (service_type = 'cinematic' and cinematic_package_id is not null and robux_amount is null)
  )
);

create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- -----------------------------------------------------------------------------
-- 3. TRIGGER: updated_at otomatis
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

drop trigger if exists trg_robux_prices_updated_at on public.robux_prices;
create trigger trg_robux_prices_updated_at
before update on public.robux_prices
for each row execute function public.set_updated_at();

drop trigger if exists trg_cinematic_packages_updated_at on public.cinematic_packages;
create trigger trg_cinematic_packages_updated_at
before update on public.cinematic_packages
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. TRIGGER: nomor pesanan unik otomatis
-- -----------------------------------------------------------------------------

create or replace function public.generate_order_number()
returns trigger
language plpgsql
as $$
declare
  candidate text;
  tries integer := 0;
begin
  if new.order_number is not null then
    return new;
  end if;

  loop
    candidate := 'SHZ-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (select 1 from public.orders where order_number = candidate);
    tries := tries + 1;
    if tries > 20 then
      raise exception 'Gagal membuat nomor pesanan unik, coba lagi.';
    end if;
  end loop;

  new.order_number := candidate;
  return new;
end;
$$;

drop trigger if exists trg_generate_order_number on public.orders;
create trigger trg_generate_order_number
before insert on public.orders
for each row execute function public.generate_order_number();

-- -----------------------------------------------------------------------------
-- 5. TRIGGER: harga dihitung SERVER-SIDE (tidak boleh dikirim dari klien)
-- -----------------------------------------------------------------------------
-- Ini mencegah pembeli mengirim total_price palsu lewat API. Untuk jumlah
-- Robux di luar katalog atau paket cinematic kosong, harga dibiarkan NULL
-- dengan price_confirmed = false, menandakan "menunggu konfirmasi admin"
-- sesuai permintaan custom order.

create or replace function public.set_order_total_price()
returns trigger
language plpgsql
as $$
declare
  matched_price numeric;
begin
  if new.service_type = 'robux' then
    select price into matched_price
    from public.robux_prices
    where amount = new.robux_amount and is_active = true
    limit 1;

    if matched_price is not null then
      new.total_price := matched_price;
      new.price_confirmed := true;
    else
      new.total_price := null;
      new.price_confirmed := false;
    end if;

  elsif new.service_type = 'cinematic' then
    select price into matched_price
    from public.cinematic_packages
    where id = new.cinematic_package_id and is_active = true
    limit 1;

    new.total_price := matched_price;
    new.price_confirmed := matched_price is not null;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_set_order_total_price on public.orders;
create trigger trg_set_order_total_price
before insert on public.orders
for each row execute function public.set_order_total_price();

-- -----------------------------------------------------------------------------
-- 6. FUNGSI: is_admin() - dipakai di dalam RLS
-- -----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 7. FUNGSI: track_order() - pelacakan pesanan oleh pembeli (tanpa login)
-- -----------------------------------------------------------------------------
-- Pembeli hanya bisa melihat SATU pesanan yang nomornya mereka ketahui sendiri
-- - bukan daftar semua pesanan - karena ini function (bukan SELECT langsung
-- ke tabel), dan nomor pesanan memakai 8 karakter acak sehingga sulit ditebak.

create or replace function public.track_order(p_order_number text)
returns table (
  order_number text,
  buyer_name text,
  roblox_username text,
  service_type public.service_type,
  robux_amount integer,
  cinematic_package_name text,
  total_price numeric,
  price_confirmed boolean,
  status public.order_status,
  notes text,
  admin_note_for_buyer text,
  cinematic_queue_position integer,
  cinematic_estimate text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select
    o.order_number,
    o.buyer_name,
    o.roblox_username,
    o.service_type,
    o.robux_amount,
    cp.name,
    o.total_price,
    o.price_confirmed,
    o.status,
    o.notes,
    o.admin_note_for_buyer,
    o.cinematic_queue_position,
    o.cinematic_estimate,
    o.created_at,
    o.updated_at
  from public.orders o
  left join public.cinematic_packages cp on cp.id = o.cinematic_package_id
  where o.order_number = p_order_number;
$$;

revoke all on function public.track_order(text) from public;
grant execute on function public.track_order(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 8. FUNGSI: submit_payment_proof() - dipakai di form checkout (fase berikutnya)
-- -----------------------------------------------------------------------------
-- Memungkinkan pembeli (tanpa login) melampirkan link bukti transfer dan
-- memindahkan status ke MENUNGGU_VERIFIKASI, tanpa memberi mereka akses UPDATE
-- penuh ke tabel orders.

create or replace function public.submit_payment_proof(p_order_number text, p_proof_url text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  update public.orders
  set payment_proof_url = p_proof_url,
      status = 'MENUNGGU_VERIFIKASI'
  where order_number = p_order_number
    and status = 'MENUNGGU_PEMBAYARAN';

  get diagnostics affected = row_count;
  return affected > 0;
end;
$$;

revoke all on function public.submit_payment_proof(text, text) from public;
grant execute on function public.submit_payment_proof(text, text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------

alter table public.admins enable row level security;
alter table public.store_settings enable row level security;
alter table public.robux_prices enable row level security;
alter table public.cinematic_packages enable row level security;
alter table public.orders enable row level security;

drop policy if exists "admins_select_self" on public.admins;
create policy "admins_select_self" on public.admins
for select to authenticated
using (user_id = auth.uid());

drop policy if exists "store_settings_public_read" on public.store_settings;
create policy "store_settings_public_read" on public.store_settings
for select to anon, authenticated
using (true);

drop policy if exists "store_settings_admin_write" on public.store_settings;
create policy "store_settings_admin_write" on public.store_settings
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "robux_prices_public_read" on public.robux_prices;
create policy "robux_prices_public_read" on public.robux_prices
for select to anon, authenticated
using (is_active = true);

drop policy if exists "robux_prices_admin_all" on public.robux_prices;
create policy "robux_prices_admin_all" on public.robux_prices
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "cinematic_packages_public_read" on public.cinematic_packages;
create policy "cinematic_packages_public_read" on public.cinematic_packages
for select to anon, authenticated
using (is_active = true);

drop policy if exists "cinematic_packages_admin_all" on public.cinematic_packages;
create policy "cinematic_packages_admin_all" on public.cinematic_packages
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Pembeli boleh membuat pesanan baru, tapi hanya dengan status awal dan tanpa
-- field yang seharusnya diisi admin (anti-manipulasi lewat API langsung).
drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert" on public.orders
for insert to anon, authenticated
with check (
  status = 'MENUNGGU_PEMBAYARAN'
  and payment_proof_url is null
  and admin_note_for_buyer is null
  and cinematic_queue_position is null
  and confirmed_at is null
  and completed_at is null
);

-- Tidak ada policy SELECT untuk anon di tabel orders - pelacakan pesanan
-- WAJIB lewat fungsi track_order() di atas, bukan query langsung.
drop policy if exists "orders_admin_select" on public.orders;
create policy "orders_admin_select" on public.orders
for select to authenticated
using (public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update" on public.orders
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders
for delete to authenticated
using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. STORAGE: bucket bukti transfer (privat, bukan public)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

drop policy if exists "payment_proofs_public_upload" on storage.objects;
create policy "payment_proofs_public_upload" on storage.objects
for insert to anon, authenticated
with check (bucket_id = 'payment-proofs');

drop policy if exists "payment_proofs_admin_read" on storage.objects;
create policy "payment_proofs_admin_read" on storage.objects
for select to authenticated
using (bucket_id = 'payment-proofs' and public.is_admin());

drop policy if exists "payment_proofs_admin_manage" on storage.objects;
create policy "payment_proofs_admin_manage" on storage.objects
for delete to authenticated
using (bucket_id = 'payment-proofs' and public.is_admin());

-- -----------------------------------------------------------------------------
-- 11. DATA AWAL: katalog harga Robux (nominal sesuai permintaan, jangan diubah
--     lewat migrasi lain)
-- -----------------------------------------------------------------------------

insert into public.store_settings (id, store_name, whatsapp_number)
values (true, 'SHENZZSTORE', '6289526067787')
on conflict (id) do nothing;

insert into public.robux_prices (tier, amount, price) values
  ('kelipatan_50', 50, 7500),
  ('kelipatan_50', 100, 15000),
  ('kelipatan_50', 150, 22500),
  ('kelipatan_50', 200, 30000),
  ('kelipatan_50', 250, 37500),
  ('kelipatan_50', 300, 45000),
  ('kelipatan_50', 350, 52500),
  ('kelipatan_50', 400, 60000),
  ('kelipatan_50', 450, 67500),
  ('kelipatan_50', 500, 75000),
  ('kelipatan_50', 550, 82500),
  ('kelipatan_50', 600, 90000),
  ('kelipatan_50', 650, 97500),
  ('kelipatan_50', 700, 105000),
  ('kelipatan_50', 750, 112500),
  ('kelipatan_50', 800, 120000),
  ('kelipatan_50', 850, 127500),
  ('kelipatan_50', 900, 135000),
  ('kelipatan_50', 950, 142500),
  ('kelipatan_50', 1000, 150000),
  ('kelipatan_500', 500, 75000),
  ('kelipatan_500', 1000, 150000),
  ('kelipatan_500', 1500, 225000),
  ('kelipatan_500', 2000, 300000),
  ('kelipatan_500', 2500, 375000),
  ('kelipatan_500', 3000, 450000),
  ('kelipatan_500', 3500, 525000),
  ('kelipatan_500', 4000, 600000),
  ('kelipatan_500', 4500, 675000),
  ('kelipatan_500', 5000, 750000)
on conflict (amount, tier) do nothing;

-- Selesai. Lanjut ke supabase/SETUP.md untuk membuat akun admin pertama.
