# Product Requirements Document (PRD) — RuangAI

> Versi: 1.2 · Tanggal: 2026-12-12 · Status: Baseline produk (pra-implementasi)  
> Dokumen terkait (SSOT): [ROADMAP.md](./ROADMAP.md) (tahapan) · [ARCHITECTURE.md](./ARCHITECTURE.md) (teknis & data) · [DESIGN.md](./DESIGN.md) (visual, UX & Anti-Slop) · [CHANGELOG.md](./CHANGELOG.md)

## 1. Ringkasan & Batasan Produk

**RuangAI** adalah portal informasi, pembelajaran, dan produktivitas AI berbahasa Indonesia untuk **pelajar, mahasiswa, guru, dan masyarakat umum**. Portal mengkurasi alat AI, prompt, materi literasi, perbandingan, template akademik, dan workflow tanpa menjalankan model AI sendiri.

- **Tagline kerja:** “Belajar Lebih Cerdas. Berkarya Lebih Luas.” *(nama, tagline, dan domain final masih terbuka).*
- **Bukan ruang lingkup (v1.x):** chatbot/AI assistant internal, model AI sendiri, API proxy, pemrosesan dokumen/gambar AI di server, akun/profil publik pengunjung, forum/DM, marketplace prompt, sertifikasi profesional, dan rekomendasi berbasis profil sensitif.

### Prinsip Produk
1. **Konten terbuka & gratis:** seluruh konten publik dapat diakses tanpa akun, tanpa paywall. Area administrasi tetap wajib autentikasi & RBAC.
2. **Human-led & transparan:** evaluasi editorial tidak disamarkan sebagai output AI; sumber, tanggal verifikasi, batasan, dan status komersial (jika kelak ada) wajib jelas.
3. **Lightweight:** tanpa inferensi AI di server; ramah perangkat/jaringan seluler.
4. **Anti-Slop DURING:** aturan anti-generik diterapkan selama perancangan dan implementasi (spesifikasi di [DESIGN.md](./DESIGN.md)).

---

## 2. Keputusan Produk & Cakupan Rilis

| Area | Keputusan | Fase |
|---|---|---|
| Target pengguna | Pelajar, mahasiswa, guru, masyarakat umum | Semua |
| Akses konten publik | Gratis, terbuka, tanpa login pengunjung | Semua |
| Pengelolaan konten | Admin dan editor internal via CMS | Semua |
| Modul MVP | 1) Prompt Library, 2) AI Directory (+ Beranda, Navigasi, Pencarian) | **MVP (M0–M4)** |
| Modul Lanjutan | 3) AI Learning *(termasuk panduan/artikel lepas)*, 4) AI Comparison, 5) Academic Templates, 6) AI Workflow Gallery | **Post-MVP (M5–M7)** |
| AI internal / server inference | Tidak dibangun | Di luar scope |
| Monetisasi awal | Hanya **Google AdSense** (default OFF; aktif setelah disetujui) | Gerbang terpisah |
| Sponsor, advertorial, affiliate, langganan | Tidak diterapkan pada tahap awal | Di luar scope |
| Arah visual & standar A11y | Editorial Digital · Target **WCAG 2.2 AA** | Semua |

> **Aturan MVP Homepage & Navigasi:** Pada rilis MVP, menu navigasi dan Homepage hanya menampilkan modul yang sudah aktif (Prompt Library & AI Directory). Modul M5–M7 tidak boleh ditampilkan sebagai tautan mati atau halaman placeholder kosong.

---

## 3. Target Pengguna & Kebutuhan Inti

- **Pelajar:** alat belajar yang aman, contoh prompt siap ubah, literasi etika/batas AI, template tugas.
- **Mahasiswa:** alat riset & sitasi, prompt/template akademik, batasan plagiarisme, perbandingan harga & fitur.
- **Guru:** workflow pengajaran, materi literasi AI, template persiapan ajar, panduan privasi peserta didik.
- **Masyarakat umum:** bahasa sederhana, alat produktivitas harian, cara memverifikasi hasil AI dan menjaga privasi.

---

## 4. Ruang Lingkup Modul Konten

Setiap modul mewarisi **Aturan Konten Umum**: judul, slug stabil, ringkasan, kategori/tag, status publikasi (`draft` → `review` → `published` → `archived`), penulis/editor, tanggal buat/ubah, sumber bila relevan, dan metadata SEO.

### 4.1 Prompt Library *(MVP)*
- **Tujuan:** koleksi prompt yang dapat dicari, dipahami, disalin, dan dirakit secara deterministik.
- **Kategori:** Pendidikan sekolah, Pendidikan tinggi, Penelitian, Penulisan, Produktivitas, Bahasa, Kreativitas, Teknologi & pemrograman, Karier, Analisis data.
- **Fitur & Kriteria:** filter kategori/tingkat/tujuan/alat kompatibel; blok prompt dengan tombol salin aksesibel + fallback pilih manual; variabel + contoh keluaran/batasan; **Prompt Builder** berbasis form di browser (tanpa panggilan AI API); prompt terkait.

### 4.2 AI Directory *(MVP)*
- **Tujuan:** menemukan layanan AI berdasarkan kebutuhan, harga, dan batasan nyata.
- **Kategori:** Chatbot, Writing, Research, Search, Presentation, Image, Video, Audio & transcription, Coding, Productivity, Education, Data analysis.
- **Fitur & Kriteria:** filter kategori, harga, paket gratis, bahasa, platform, kebutuhan akun; halaman detail (fungsi, pro/kontra, **batasan paket gratis**—dilarang klaim "gratis" tanpa batasannya, mata uang/wilayah harga, alternatif); tautan situs resmi bertanda eksternal; wajib memiliki `last_verified_at`, `next_review_at`, dan penanda visual bila belum diverifikasi/kedaluwarsa.

### 4.3 AI Learning *(Post-MVP — M5)*
- **Tujuan:** membangun literasi AI bertahap melalui kursus terstruktur dan panduan/artikel lepas (`guide`).
- **Kategori:** AI Fundamentals, Generative AI, Prompt Engineering, AI for Education, AI for Research, AI for Productivity, AI Ethics, AI Literacy, Digital Safety.
- **Tingkat:** Beginner, Intermediate, Advanced.
- **Fitur & Kriteria:** katalog kursus & panduan lepas; halaman kursus (tujuan, estimasi waktu, prasyarat, bab); materi artikel/bab; navigasi bab; kuis statis tersimpan dengan **penjelasan jawaban** (wajib aksesibel keyboard & *screen reader*); progres lokal opsional di `localStorage` browser tanpa akun. Sertifikat bukan bagian MVP dan tidak diklaim sebagai sertifikasi profesional.

### 4.4 AI Comparison *(Post-MVP — M5)*
- **Tujuan:** membandingkan layanan dengan kriteria eksplisit tanpa pemenang mutlak di luar konteks.
- **Fitur & Kriteria:** tabel perbandingan per kategori + tampilan mobile adaptif; ringkasan *"cocok untuk kebutuhan apa"*; metodologi & tanggal evaluasi; wajib membedakan **fakta vendor**, **hasil pengujian**, dan **penilaian editorial**; data kosong wajib ditulis `"belum tersedia"`; wajib memiliki `last_verified_at` & `next_review_at`.

### 4.5 Academic Templates *(Post-MVP — M6)*
- **Tujuan:** dokumen & lembar kerja akademik siap unduh dan sesuaikan.
- **Kategori:** Tugas sekolah, Tugas kuliah, Proposal & penelitian, Jurnal ilmiah, Presentasi, Metodologi, Analisis data, Administrasi akademik, Referensi & sitasi.
- **Format:** DOCX, XLSX, PPTX, PDF, ODT, ODS, ZIP *(tanpa format bermakro)*.
- **Fitur & Kriteria:** filter kategori & format; preview file (PDF/gambar preview yang disediakan); unduhan langsung dengan info tipe, ukuran, versi, lisensi/sumber; peringatan perbedaan format institusi; file wajib bebas metadata PII dan lolos pemeriksaan sebelum terbit.

### 4.6 AI Workflow Gallery *(Post-MVP — M7)*
- **Tujuan:** alur kerja praktis lintas alat, prompt, dan template.
- **Kategori:** Belajar, Penulisan, Penelitian, Presentasi, Desain, Video, Produktivitas, Analisis data, Pemrograman.
- **Fitur & Kriteria:** tujuan, prasyarat, estimasi waktu, alternatif alat agar tidak terkunci satu vendor; daftar tahapan terstruktur (**input, tindakan, output, dan titik wajib verifikasi manusia**); diagram alur yang juga terbaca sebagai teks; relasi ke entri Prompt, AI Directory, AI Learning, dan Template.

---

## 5. Fitur Lintas Modul & Administrasi

- **Pencarian Global:** mencari judul, ringkasan, tag, dan isi lintas modul aktif; hasil dikelompokkan per modul; menyediakan saran pencarian (tanpa menyimpan query pribadi) dan *empty state*; tanpa layanan berbayar tahap awal.
- **Taksonomi & Relasi:** kategori untuk struktur utama, tag untuk lintas kategori, slug stabil, relasi editorial antar-modul dikelola dari CMS.
- **SEO Dasar:** title/description unik, canonical URL, `sitemap.xml`, `robots.txt`, Open Graph, breadcrumb, structured data valid sesuai tipe, dan redirect permanen saat slug berubah.
- **Administrasi CMS:** autentikasi & RBAC (`admin`, `editor`), alur `draft`/`review`/`published`/`archived`, jadwal publikasi, riwayat revisi, media/file management, pengelolaan taksonomi, konfigurasi iklan, dan *audit log* tindakan penting.

---

## 6. Kebijakan Monetisasi Awal — Google AdSense

1. **Eksklusif & Opsional:** Google AdSense adalah satu-satunya sumber monetisasi awal. Integrasi disiapkan sejak pengembangan (default **OFF**), tetapi iklan **hanya diaktifkan** setelah konten, halaman legal, mekanisme consent, dan persetujuan Google terpenuhi. Situs tetap rilis bila AdSense belum disetujui.
2. **Kontrol & Keamanan:** Admin dapat mengatur slot yang diizinkan dan mengaktifkan/mematikan **global kill switch** dari CMS tanpa mengubah kode. Publisher ID disimpan di konfigurasi server/environment (tidak di-hardcode di kode publik); `ads.txt` disajikan pada root domain saat ID tersedia.
3. **Integritas Editorial & UX:**
   - Iklan wajib berlabel eksplisit **“Iklan”**, terpisah jelas dari konten, tidak menyamar sebagai prompt/hasil cari/rekomendasi/tombol salin/unduh.
   - Dilarang tampil di area admin, halaman login, halaman error (404/500), atau halaman tipis/pencarian kosong.
   - Dilarang mengajak atau memberi insentif klik iklan.
   - Slot memiliki dimensi terencana (menekan CLS) dan runtuh rapi tanpa ruang kosong besar jika gagal/nonaktif.
   - Pengujian Core Web Vitals dilakukan dalam kondisi iklan aktif dan nonaktif.

---

## 7. Kebutuhan Non-Fungsional & Kepatuhan

- **Performa & Responsivitas:** *static-first* dengan caching/revalidation; bebas horizontal overflow (kecuali tabel/diagram terkontrol); konten utama tetap terbaca saat JS non-esensial gagal; target Core Web Vitals diukur pasca-implementasi (bukan klaim sebelum uji).
- **Keamanan:** proteksi rute admin & RBAC sisi server; validasi input & sanitasi HTML; allowlist tipe/ukuran upload, bebas makro & metadata PII; rahasia di env server; HTTPS; backup & prosedur pemulihan.
- **Privasi & Perlindungan Pelajar (UU PDP):**
  - Tanpa akun pengunjung; pengumpulan data seminimal mungkin.
  - Kepatuhan **UU No. 27/2022 (UU PDP)** dan aturan privasi anak/pelajar: hindari pengumpulan data pribadi anak; gunakan mode **Non-Personalized Ads (NPA)** serta blokir kategori iklan sensitif di AdSense.
  - Sediakan Kebijakan Privasi dan mekanisme *consent/cookie* yang sesuai wilayah (termasuk standar CMP yang diakui Google jika melayani wilayah yang mewajibkannya) sebelum skrip iklan/analitik yang memerlukan izin dimuat.
  - Peringatan bagi pengguna sebelum menuju tautan layanan AI eksternal agar tidak mengunggah data sensitif.
- **Aksesibilitas:** target **WCAG 2.2 AA** (navigasi keyboard, fokus terlihat, kontras terukur, semantik heading/landmark, label form, status dinamis aksesibel).
- **Kebijakan Editorial:** dilarang mengarang harga, statistik, testimoni, atau dukungan bahasa; bedakan fakta vs opini; koreksi kesalahan secara transparan; hormati hak cipta.

---

## 8. Indikator Keberhasilan & Definisi Selesai

- **Indikator Awal (diukur via event agregat tanpa PII):** trafik organik, klik hasil pencarian internal *(tanpa merekam teks query pribadi)*, jumlah salin prompt, klik keluar ke situs resmi alat AI, unduhan template, penyelesaian materi/kuis, serta proporsi entri direktori dalam masa verifikasi. Target angka ditetapkan setelah baseline tersedia.
- **Kriteria Rilis Publik (MVP Gate / Full Gate):**
  1. Seluruh modul pada cakupan rilis berfungsi dan dapat diakses publik tanpa akun.
  2. Admin/editor dapat mengelola, meninjau, dan menerbitkan konten dengan RBAC & audit log aman.
  3. Pencarian, filter, salin prompt, tautan keluar, dan unduhan (bila aktif) teruji.
  4. Layout responsif, kontras & aksesibilitas WCAG 2.2 AA, serta **Anti-Slop Delivery Gate** terverifikasi.
  5. Halaman Kebijakan Privasi, Syarat Penggunaan, Kontak, dan Kebijakan Editorial aktif.
  6. Kesiapan teknis AdSense (`ads.txt`, konfigurasi, consent, kill switch) teruji; tidak ada monetisasi non-AdSense.
  7. Tidak ada rahasia/data sensitif di sisi klien; backup, monitoring, dan prosedur rollback teruji.
  8. Tidak ada klaim "lulus uji" tanpa bukti hasil pengujian aktual.

---

## 9. Hal yang Masih Terbuka

1. Nama merek, domain, dan logo final.
2. Anggaran hosting, kapasitas tim, dan pilihan stack final (PoC CMS).
3. Pilihan penyedia analytics bebas-cookie & CMP yang sesuai.
4. Publisher ID AdSense (menunggu kesiapan domain & persetujuan Google).
5. Lisensi distribusi template akademik & frekuensi SLA verifikasi direktori.
6. Kebijakan kontribusi eksternal di masa depan.
