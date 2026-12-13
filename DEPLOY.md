# Deploy: Next.js di Vercel, database di Supabase

Payload tetap berjalan di dalam aplikasi Next.js, jadi "backend" di Supabase berarti database PostgreSQL (dan nanti penyimpanan file). Autentikasi dan hak akses tetap dikerjakan Payload, bukan Supabase Auth.

## Sebelum mulai

- Vercel Hobby hanya untuk penggunaan non-komersial pribadi. Selama tidak ada iklan atau penghasilan, proyek ini sesuai. Menyalakan AdSense akan melanggar syaratnya (baca ulang syarat Vercel saat mendaftar).
- Buat proyek Supabase di wilayah Singapura. `vercel.json` menempatkan fungsi Vercel di `sin1` supaya dekat dengan database.

## Langkah

1. Dorong folder `app/` ke repositori GitHub.
2. Supabase: salin string **Transaction pooler** dari tombol Connect. Simpan sandi database.
3. Vercel: Add New Project, impor repositori, Framework Next.js. Build command otomatis memakai `vercel-build` (menjalankan migrasi, lalu `next build`).
4. Isi variabel lingkungan dari `.env.vercel.example`. `PAYLOAD_SECRET`: `openssl rand -hex 32`. `PUBLIC_URL` harus sama persis dengan alamat produksi.
5. Deploy. Segera buka `/admin` dan buat akun admin pertama. Formulir akun pertama terbuka untuk siapa pun sampai satu akun ada.
6. Jalankan `scripts/smoke.sh https://alamat-anda production`.

## Keamanan database

Supabase membuka tabel schema `public` lewat Data API untuk role `anon` dan `authenticated`. Migrasi `lock_public_api` menyalakan RLS di semua tabel dan mencabut hak kedua role, sehingga kunci `anon` yang bersifat publik tidak bisa membaca tabel pengguna. `tests/rls.test.ts` membuktikan tabel terbuka sebelum migrasi dan tertutup sesudahnya, dan gagal bila ada tabel baru tanpa RLS. Setiap migrasi yang membuat tabel baru harus menyalakan RLS pada tabel itu.

Setelah deploy pertama, periksa di dashboard Supabase (Advisors, Security) bahwa tidak ada peringatan RLS.

## Hal yang belum terbukti

- Semua tes berjalan melawan PostgreSQL 16 lokal dan PgBouncer mode transaksi. Supavisor milik Supabase belum dicoba.
- Batas Vercel (waktu fungsi, ukuran paket fungsi, cold start panel admin Payload) belum diukur. Deploy pertama akan menunjukkannya.
- Preview deployment memakai alamat berbeda dari `PUBLIC_URL`, sehingga login admin di sana ditolak oleh CSRF. Pakai alamat produksi untuk admin.
- Penyimpanan file (Supabase Storage lewat S3) belum tersambung ke aplikasi (M6).
