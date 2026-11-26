# SHENZZSTORE

Digital Store untuk top up Robux dan jasa Cinematic Roblox.
Owner By SHENZZSTORE · Created By SHENZZSTORE.

Seluruh fitur yang diminta sudah dibangun dan benar-benar berfungsi - bukan
mockup. Yang tersisa hanyalah kamu membuat project Supabase-mu sendiri dan
mengisi pengaturan toko (lihat panduan di bawah), karena itu memang butuh
akun Supabase milikmu sendiri.

## Alur Lengkap yang Sudah Berfungsi

**Sisi Pembeli**
- Intro -> Beranda -> pilih Robux (kelipatan 50/500 otomatis dari katalog, atau Custom Order) atau Cinematic (daftar paket dari database).
- Checkout: form nama & username Roblox -> pesanan tersimpan ke database dengan nomor pesanan unik -> halaman pembayaran menampilkan info DANA & total -> unggah bukti transfer -> status otomatis jadi MENUNGGU VERIFIKASI -> halaman "Terima Kasih" dengan animasi, efek suara sukses, nomor pesanan, dan tombol konfirmasi ke WhatsApp.
- Lacak Pesanan: masukkan nomor pesanan, lihat status real-time, posisi antrean Cinematic, dan catatan dari penjual - tanpa bisa melihat pesanan orang lain.
- Harga TIDAK PERNAH dipercaya dari input pembeli - selalu dihitung ulang oleh database dari katalog resmi, sehingga tidak bisa dimanipulasi lewat API langsung.

**Sisi Owner (Dashboard Admin, di `/admin`)**
- Login aman pakai Supabase Auth (bukan password di kode) - akun dibuat lewat dashboard Supabase, bukan form publik.
- **Ringkasan**: total transaksi, total pendapatan, total pembeli, jumlah pesanan per status.
- **Pesanan**: tabel semua pesanan (nomor, pembeli, Roblox username, layanan, total, bukti transfer, tanggal, status) + tombol Konfirmasi Pembayaran.
- **Saldo Masuk**: daftar pembayaran yang sudah dikonfirmasi, dipisah dari yang masih menunggu verifikasi.
- **Pengiriman Robux**: daftar pembeli yang harus dikirim Robux + tombol TANDAI SUDAH DIKIRIM.
- **Antrean Cinematic**: ubah status pengerjaan, posisi antrean, estimasi, dan catatan untuk pembeli.
- **Pengaturan Toko**: ubah nomor & nama DANA, nomor WhatsApp, info toko, harga Robux per nominal, serta tambah/nonaktifkan/hapus paket Cinematic.

## Yang Perlu Kamu Lakukan Sebelum Dipakai

1. Ikuti `supabase/SETUP.md` untuk membuat project Supabase, menjalankan `supabase/schema.sql`, dan membuat akun admin pertama.
2. Login ke `/admin/pengaturan`, isi **Nomor & Nama DANA** (wajib, supaya halaman pembayaran menampilkan info yang benar) dan nomor WhatsApp kalau berbeda dari default.
3. Tambahkan paket **Cinematic** lewat `/admin/pengaturan` - tanpa ini, halaman Jasa Cinematic akan menampilkan pesan "belum ada paket" (ini disengaja, bukan bug, supaya tidak menampilkan data palsu).
4. Tambahkan file `public/audio/backsound.mp3` kalau ingin backsound instrumental (lihat `public/audio/BACA-INI.txt`).

## Menjalankan dari HP Android (tanpa laptop)

Karena proyek ini perlu `npm install` yang berat dijalankan langsung di HP,
cara paling praktis dari Android adalah lewat IDE cloud berbasis browser:

1. **Unggah ke GitHub** (bisa dari browser HP):
   - Buat akun di github.com, buat repository baru bernama `shenzzstore`.
   - Gunakan menu "Add file" -> "Upload files" di GitHub, lalu unggah seluruh isi folder ini.
2. **Buka & jalankan lewat StackBlitz** (gratis, jalan penuh di browser HP):
   - Buka `https://stackblitz.com/github/USERNAME-GITHUB-KAMU/shenzzstore` (ganti `USERNAME-GITHUB-KAMU`).
   - Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` lewat panel Environment Variables di StackBlitz.
   - StackBlitz otomatis menjalankan `npm install` dan server dev - kamu langsung lihat hasilnya live.
3. **Alternatif**: import repo yang sama ke `bolt.new` atau Replit.

## Menjalankan secara lokal (kalau nanti pakai laptop/PC)

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

## Menambahkan Backsound

Lihat file `public/audio/BACA-INI.txt` - taruh file instrumental royalty-free
di sana dengan nama `backsound.mp3`. Tombol ON/OFF di navbar akan langsung
memutarnya secara loop begitu file itu ada.

## Deploy agar bisa diakses publik

1. Push/upload project ke GitHub.
2. Buat akun di **vercel.com**, pilih "Import Git Repository", pilih repo `shenzzstore`.
3. Isi Environment Variables di Vercel: `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
4. Klik Deploy - Vercel akan memberi link publik yang bisa dibagikan.

Semua langkah di atas bisa dilakukan lewat browser HP Android, tidak
memerlukan laptop.

## Catatan Keamanan

- Password admin TIDAK ADA di kode manapun - hanya tersimpan di Supabase Auth.
- Pembeli tidak bisa melihat, mengubah, atau menghapus pesanan orang lain (Row Level Security di level database, bukan hanya di tampilan).
- Pembeli tidak bisa mengirim harga palsu - database selalu menghitung ulang dari katalog resmi.
- Bukti transfer disimpan di storage privat - hanya admin yang bisa membukanya (lewat signed URL sementara).
- Aplikasi ini TIDAK PERNAH meminta password Roblox atau kode OTP dari siapa pun.

## Struktur Project

```
shenzzstore/
  supabase/
    schema.sql          seluruh skema database + RLS + fungsi + seed katalog harga
    SETUP.md            panduan setup Supabase & membuat akun admin, langkah demi langkah
  src/
    components/
      layout/      Navbar, Footer
      ui/          Button, LinkButton, VolumeControl, LoadingScreen
      admin/       ProtectedRoute, AdminLayout (tab navigasi dashboard)
    context/
      AudioContext.tsx       state backsound + efek suara
      AdminAuthContext.tsx   session Supabase Auth + status admin
    lib/
      sound.ts, format.ts, orderStatus.ts
      robux.ts, cinematic.ts, storeSettings.ts     data publik (katalog, paket, info toko)
      orders.ts, checkoutDraft.ts                  checkout: buat pesanan, upload bukti, lacak
      adminOrders.ts, adminSettings.ts             khusus admin: kelola pesanan & pengaturan
      supabaseClient.ts
    pages/
      Intro.tsx, Home.tsx, Sosial.tsx
      Robux.tsx, Cinematic.tsx, Checkout.tsx, Lacak.tsx
      ComingSoon.tsx   (tidak lagi dipakai di rute manapun, disimpan untuk keperluan lain kalau perlu)
      admin/
        Login.tsx, AdminOverview.tsx, AdminOrders.tsx, AdminSaldo.tsx,
        AdminRobux.tsx, AdminCinematic.tsx, AdminSettings.tsx
    types/
      index.ts, checkout.ts
    App.tsx       daftar rute (termasuk rute bersarang /admin/*)
    main.tsx      entry point
  public/audio/   taruh backsound.mp3 di sini
```
