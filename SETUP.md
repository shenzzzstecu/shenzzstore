# Setup Supabase untuk SHENZZSTORE (Fase 2)

Semua langkah ini bisa dilakukan dari browser HP Android, tanpa laptop.

## 1. Buat Project Supabase

1. Buka [supabase.com](https://supabase.com) -> Sign up / Login.
2. "New Project" -> beri nama `shenzzstore`, buat password database (simpan baik-baik), pilih region terdekat (misalnya Southeast Asia - Singapore).
3. Tunggu beberapa menit sampai project selesai dibuat.

## 2. Jalankan Skema Database

1. Di sidebar project, buka **SQL Editor** -> **New query**.
2. Buka file `supabase/schema.sql` dari project ini, salin **seluruh isinya**.
3. Tempel ke SQL Editor, lalu tekan **Run**.
4. Pastikan muncul "Success. No rows returned" (atau sejenisnya) tanpa error merah.

Skema ini membuat semua tabel, aturan keamanan (RLS), fungsi database, bucket penyimpanan bukti transfer, dan mengisi katalog harga Robux sesuai nominal yang diminta.

## 3. Ambil URL & Anon Key

1. Buka **Project Settings** (ikon gerigi) -> **API**.
2. Catat nilai **Project URL** dan **anon public** key.
3. Di folder project (di HP/komputer kamu), salin `.env.example` menjadi `.env`, lalu isi:
   ```
   VITE_SUPABASE_URL=https://xxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxxxxxx
   ```
4. Kalau pakai StackBlitz, tambahkan dua variabel ini lewat panel "Environment Variables" di sana, lalu restart dev server.

## 4. Buat Akun Admin (Owner)

**PENTING:** tidak ada form pendaftaran admin di aplikasi ini dengan sengaja - akun admin hanya bisa dibuat lewat dashboard Supabase, supaya tidak ada password admin yang tertanam di kode.

1. Buka **Authentication** -> **Users** -> **Add user** -> **Create new user**.
2. Isi email dan password untuk akun owner, lalu simpan.
3. Salin **User UID** akun yang baru dibuat (terlihat di daftar users).
4. Buka **SQL Editor** -> jalankan query berikut (ganti `UID-KAMU` dengan UID tadi):
   ```sql
   insert into public.admins (user_id) values ('UID-KAMU');
   ```
   Atau lewat **Table Editor** -> tabel `admins` -> **Insert row** -> isi `user_id` dengan UID tersebut.

Tanpa baris di tabel `admins` ini, akun tetap bisa login tapi dashboard akan menolaknya (dianggap bukan admin) - ini aturan keamanan di level database (RLS), bukan sekadar di tampilan.

## 5. Cek Bucket Penyimpanan

1. Buka **Storage** di sidebar - pastikan bucket `payment-proofs` sudah ada (dibuat otomatis oleh `schema.sql`).
2. Bucket ini **privat** (bukan public): pembeli bisa mengunggah bukti transfer, tapi hanya admin yang bisa melihatnya kembali.

## 6. Coba Login

1. Jalankan aplikasi (`npm run dev` atau lewat StackBlitz), buka `/admin/login`.
2. Masuk dengan email & password admin yang dibuat di langkah 4.
3. Kalau berhasil, kamu akan melihat halaman dashboard penanda Fase 2.

## Menambah admin lain di kemudian hari

Ulangi langkah 4: buat user baru di Authentication, lalu tambahkan UID-nya ke tabel `admins`. Untuk mencabut akses admin, hapus baris UID tersebut dari tabel `admins` (akunnya tetap ada, hanya tidak dianggap admin lagi).
