# PortfolioCraft — Vibe Coder Portfolio & Soft CMS

Website portofolio **mobile-first** dua bahasa (**ID | EN**) dengan panel **Single-Owner CMS** bergaya *Soft Dashboard*, 3 tema halaman publik (**Navy**, **Black OLED `#000000`**, **Soft Light**), serta 8 efek interaksi native-like menggunakan **Framer Motion**.

## Fitur Utama

- **Dual Data Mode Otomatis**:
  - **Local Demo Mode (Default)**: Aktif otomatis saat `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` belum diisi. Semua perubahan profil, proyek, upload foto WebP, dan pesan masuk tersimpan di `localStorage`.
  - **Supabase Live Mode**: Aktif otomatis saat variabel `.env` Supabase diisi (aman — hanya memakai `anon` key publik, tanpa `service_role` key).
- **8 Efek Interaksi Mobile-First**:
  1. Sticky Header (glassmorphism saat `scrollY > 24px`)
  2. Bottom Navigation (`layoutId` Framer Motion + safe-area)
  3. Scroll Snap Carousel (peek ~15% di HP, grid 3 kolom di desktop)
  4. Bottom Sheet (drag-to-close dengan spring Framer Motion)
  5. Swipe to Dismiss (kartu update/testimoni, kotak masuk admin, dan toast)
  6. Pull to Refresh (rubber-band damping saat `scrollTop === 0`)
  7. Skeleton Loading (shimmer diagonal saat ganti bahasa, filter, atau kompres foto)
  8. Floating Action Button (FAB)
- **Upload Foto Profil**: Crop otomatis rasio **1:1** dari tengah, kompresi **WebP** di browser (`<150 KB`), validasi JPG/PNG/WebP maks 5 MB, preview instan, dan fallback inisial.
- **2 Bahasa (`ID | EN`)**: Fallback otomatis ke kolom `*_id` bila `*_en` kosong.

## Kredensial Local Demo Mode

Akses panel admin lewat ikon gembok kecil di footer website atau langsung ke `/admin/login`.

- **Email**: `admin@portfoliocraft.local`
- **Password**: `demo1234`

> Petunjuk akun demo ini otomatis disembunyikan ketika website sudah terhubung ke Supabase asli.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Menghubungkan Supabase (Opsional Produksi)

1. Buat project baru di Supabase.
2. Jalankan seluruh isi file `supabase/schema.sql` di **SQL Editor**.
3. Buat 2 bucket Storage publik: `avatars` dan `projects`, lalu batasi policy `INSERT/UPDATE/DELETE` khusus user yang lulus `public.is_admin()`.
4. Buat 1 akun admin di menu **Authentication → Users**, lalu daftarkan `user_id` ke tabel `public.admins`:
   ```sql
   insert into public.admins (user_id) values ('UUID-USER-ADMIN-ANDA');
   ```
5. Matikan **Enable sign ups** publik di pengaturan Auth Supabase.
6. Salin `.env.example` menjadi `.env` lalu isi:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

## Deploy ke GitHub & Vercel

1. Pastikan `.env` dan `.env.local` tetap di-ignore (sudah tercantum di `.gitignore`).
2. Push repository ke GitHub dan impor di Vercel.
3. File `vercel.json` sudah disertakan agar refresh halaman di `/admin` atau `/admin/login` tidak mengembalikan 404.
