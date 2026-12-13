# DESIGN.md — RuangAI

> Versi: 1.3 · Tanggal: 2026-12-12 · Arah: **Editorial Digital** · Mode: **Anti-Slop DURING**  
> Mengacu pada scope di [PRD.md](./PRD.md) dan arsitektur di [ARCHITECTURE.md](./ARCHITECTURE.md).

## 1. Karakter & Prinsip Visual

RuangAI harus terasa seperti **publikasi pengetahuan modern dengan utilitas digital**: tenang, terkurasi, hangat, dan cermat. **Bukan** landing page AI futuristik/neon/cyberpunk, dashboard SaaS dingin, atau halaman penuh kartu seragam.

1. **Konten adalah pusat:** hierarki ukuran, berat, lebar baca (`72ch`), dan spasi mengalahkan dekorasi.
2. **Variasi pola per jenis konten:** jangan memaksa prompt, alat, materi, perbandingan, dan template ke satu desain kartu yang sama.
3. **Border & permukaan sebelum shadow:** gunakan kontras permukaan dan garis hemat; hindari *glassmorphism*, gradien default, animasi dekoratif, atau ikonografi AI klise (robot, otak bercahaya, jaringan neon).
4. **Responsif berbasis perilaku & A11y sejak awal:** reflow alami lintas viewport, target sentuh minimal `44×44px`, hormati `prefers-reduced-motion`, dan lolos kontras **WCAG 2.2 AA**.

---

## 2. Design Tokens (Sumber Tunggal)

> Seluruh pasangan di bawah dihitung ulang di M1 dengan rumus WCAG 2.x (tabel di §2.1) dan memenuhi standar minimal **WCAG 2.2 AA** (teks normal ≥ 4.5:1, UI/border interaktif ≥ 3.0:1).  
> **Aturan penting:** `--color-accent-bg` (`#D98A45`) **hanya** digunakan sebagai latar solid dengan teks `--color-ink` (5.91:1); untuk teks/ikon aksen di atas kertas/putih wajib memakai `--color-accent` (`#9C4F0F`, 5.52:1 / 5.93:1). Border input/kontrol interaktif wajib memakai `--color-border-strong` (3.47:1 / 3.73:1), bukan `--color-line` (dekoratif).

```css
:root {
  /* Color — Core & Surface */
  --color-ink: #172321;           /* Teks utama (15.05:1 di paper, 16.17:1 di surface) */
  --color-muted: #626E6A;         /* Teks sekunder (4.94:1 di paper, 5.31:1 di surface, 4.67:1 di surface-tint) */
  --color-paper: #F7F7F2;         /* Latar utama halaman */
  --color-surface: #FFFFFF;       /* Permukaan konten / kartu */
  --color-surface-tint: #EBF2EF;  /* Latar blok prompt / highlight lembut */
  --color-line: #DCE2DC;          /* Garis pemisah dekoratif non-interaktif */
  --color-border-strong: #7B8783; /* Border input, checkbox, kontrol UI (>= 3.47:1) */

  /* Color — Brand & Focus */
  --color-primary: #176B5B;       /* Aksen aksi utama (5.94:1 di paper; teks putih 6.38:1) */
  --color-primary-hover: #105447;
  --color-accent: #9C4F0F;        /* Teks/ikon aksen editorial (5.52:1 di paper) */
  --color-accent-bg: #D98A45;     /* Latar badge aksen — wajib pakai teks --color-ink */
  --color-focus: #105447;         /* Focus ring: 2px solid + 2px offset */

  /* Color — Semantic Status (pasangan teks + latar >= 4.9:1) */
  --color-success: #26734D;
  --color-success-bg: #EBF5EF;
  --color-warning: #946018;
  --color-warning-bg: #FDF5E6;
  --color-danger: #B33A35;
  --color-danger-bg: #FBECEB;

  /* Typography */
  --font-display: "Source Serif 4", "Literata", Georgia, serif;
  --font-ui: "Inter", "Source Sans 3", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Type Scale */
  --text-hero: clamp(2.25rem, 5vw, 4.25rem);
  --text-h1: clamp(2rem, 3.5vw, 3rem);
  --text-h2: clamp(1.5rem, 2.5vw, 2rem);
  --text-h3: clamp(1.25rem, 1.8vw, 1.5rem);
  --text-body: 1rem;              /* line-height: 1.6 */
  --text-meta: 0.875rem;          /* batas minimal teks UI 0.8125rem */

  /* Spacing (kelipatan 4/8px) */
  --space-1: 0.25rem;  --space-2: 0.5rem;   --space-3: 0.75rem;  --space-4: 1rem;
  --space-5: 1.5rem;   --space-6: 2rem;     --space-7: 3rem;     --space-8: 4rem;

  /* Layout & Shape */
  --content-reading: 72ch;
  --content-wide: 76rem;
  --page-gutter: clamp(1rem, 3vw, 2.5rem);
  --radius-small: 0.25rem;
  --radius-medium: 0.5rem;
  --radius-large: 0.75rem;
}
```

- *Dark mode* tidak dibangun sebelum dirancang dan diuji tersendiri (dilarang *auto-invert*).

### 2.1 Audit Kontras (M1, dihitung, bukan perkiraan)

| Pasangan | Rasio | Syarat | Hasil |
|---|---|---|---|
| ink / paper · surface · surface-tint | 15.05 · 16.17 · 14.23 | 4.5 | Lulus |
| muted / paper · surface · surface-tint | 4.94 · 5.31 · 4.67 | 4.5 | Lulus *(nilai lama `#65716D` hanya 4.47 di surface-tint, gagal; diganti)* |
| putih / primary · primary-hover | 6.38 · 8.82 | 4.5 | Lulus |
| primary / paper · surface-tint | 5.94 · 5.62 | 4.5 | Lulus |
| accent / paper · surface · surface-tint | 5.52 · 5.93 · 5.22 | 4.5 | Lulus |
| ink / accent-bg | 5.91 | 4.5 | Lulus |
| success, warning, danger di atas bg statusnya | 5.17 · 4.91 · 5.12 | 4.5 | Lulus |
| border-strong / paper · surface · surface-tint | 3.47 · 3.73 · 3.28 | 3.0 | Lulus |
| focus / paper · surface · surface-tint | 8.21 · 8.82 · 7.76 | 3.0 | Lulus |
| line / paper | 1.22 | tidak berlaku | Dekoratif saja; dilarang untuk batas kontrol |

Pasangan `success`/`warning`/`danger` di atas `--color-paper` juga lulus (5.37 · 4.95 · 5.47). Pasangan baru wajib dihitung sebelum dipakai.

### 2.2 Font Self-Hosted (final)

| Peran | Font | Berkas (subset `latin`) | Ukuran | Lisensi |
|---|---|---|---|---|
| Display | Source Serif 4 (variabel, sumbu berat) | `source-serif-4-latin-wght-normal.woff2` | 51 KB | OFL-1.1 |
| UI | Inter (variabel, sumbu berat) | `inter-latin-wght-normal.woff2` | 48 KB | OFL-1.1 |
| Mono | JetBrains Mono 400 | `jetbrains-mono-latin-400-normal.woff2` | 21 KB | OFL-1.1 |

- Bahasa Indonesia memakai huruf Latin dasar; subset `latin` mencakup huruf, angka, tanda baca, tanda kutip lengkung, dan tanda pisah. Subset `latin-ext` tidak dimuat.
- Sumber berkas: paket npm `@fontsource-variable/*` dan `@fontsource/jetbrains-mono`. Tag lisensi diambil dari `package.json` paket; teks lisensi OFL penuh wajib disertakan di repo saat M2.
- `font-display: swap` dan tumpukan fallback sistem tetap dipakai. Total sekitar 120 KB; pemuatan di jaringan seluler belum diukur (dijadwalkan M4.5).

---

## 3. Breakpoint, Layout & Perilaku Responsif

Gunakan breakpoint sebagai batas uji (`<=479px` ponsel kecil, `480–767px` ponsel besar, `768–1023px` tablet, `1024–1279px` laptop, `>=1280px` desktop), dengan perubahan layout mengikuti kebutuhan konten:

- **Navigasi:** Desktop menampilkan wordmark, menu modul aktif, dan pencarian. Mobile menggunakan menu ringkas aksesibel tanpa menyembunyikan modul utama atau pencarian di lokasi tersembunyi.
- **Katalog & Filter:** Desktop memakai filter samping/toolbar; mobile memindahkan filter ke *drawer/dialog* tertutup dengan ringkasan filter aktif & tombol reset (state dipertahankan saat ditutup).
- **Tabel Komparasi:** Dilarang mengecilkan font agar muat. Pilih per-konten: scroll horizontal terkontrol dengan petunjuk visual, tampilan bertumpuk per layanan di mobile, atau kolom prioritas dengan detail ekspansi.
- **Diagram Workflow:** Desktop horizontal/vertikal; mobile menjadi alur daftar vertikal; seluruh informasi diagram wajib tersedia sebagai teks.

---

## 4. Pola Halaman & Komponen Wajib

### Pola Halaman Publik & Sistem
- **Homepage:** Header → Hero editorial + pencarian global → Pintu modul **yang aktif** *(saat MVP hanya Prompt Library & AI Directory)* → Kurasi pilihan per modul aktif (variasikan format daftar editorial & grid) → Footer.
- **Katalog & Hasil Pencarian Global:** Breadcrumb → Judul & deskripsi → Pencarian/filter + jumlah hasil → Untuk *Search*: tab/kelompok hasil per modul, saran pencarian saat kosong, tanpa menyisipkan iklan di kontrol filter.
- **Detail Prompt & Prompt Builder:** Metadata + deskripsi + batasan → Form variabel dinamis (*Prompt Builder*) + pratinjau teks langsung deterministik (monospace di `--color-surface-tint`) + tombol **“Salin prompt”** dengan pengumuman *screen reader* (`aria-live`) + fallback seleksi manual → Prompt terkait.
- **Detail AI Tool:** Ringkasan + status verifikasi (`last_verified_at` & peringatan mencolok bila melewati `next_review_at`) → Harga & batasan paket gratis → Pro/kontra & alternatif → Tautan resmi bertanda eksternal + catatan peringatan privasi sebelum keluar.
- **Kursus, Materi/Guide & Kuis (M5):** Info kursus (tujuan, level, durasi, daftar bab) → Halaman baca `72ch` + navigasi bab + penanda progres lokal opsional → Blok **Kuis Aksesibel** (radio/form berlabel, tombol periksa, kotak penjelasan per jawaban dengan status teks+ikon bukan warna saja).
- **Komparasi (M5), Template (M6), Workflow (M7):** Sesuai fitur modul di `PRD.md` (metodologi + badge fakta/uji/editorial + `"belum tersedia"`; preview PDF/gambar + ukuran/format/lisensi + tombol **“Unduh template”**; tahapan input-aksi-output + kotak sorotan *“Wajib Diperiksa Manusia”*).
- **Legal, Kontak & Error (404/500):** Tata letak baca `72ch`, navigasi pemulihan yang jelas, **bebas iklan**.
- **Consent / Cookie UI:** Banner non-intrusif di bagian bawah (tidak memblokir konten utama di *first paint* untuk mode membaca), tombol setara untuk *Terima* / *Tolak Non-Esensial* / *Atur*, fokus keyboard terjebak rapi hanya pada modal pengaturan.
- **Area Admin/CMS:** Gunakan tema bawaan CMS yang diselaraskan dengan palet/tipografi dasar; tidak perlu merancang ulang UI standar CMS kecuali alur pratinjau editorial atau manajemen `AdConfig`.

### Standar Komponen & Copywriting
- Setiap elemen interaktif wajib mendefinisikan state: `default`, `hover`, `focus-visible` (tidak tertutup *sticky header*), `active`, `disabled`, `loading` (tanpa *layout shift*), dan `error` (pesan terhubung ke field).
- Label tombol memakai kata kerja spesifik (*“Salin prompt”*, *“Unduh template”*), bukan *“Klik di sini”*. Hindari klaim hiperbolik (*“revolusi AI”*, *“terbaik”* tanpa kriteria) serta angka/testimoni fiktif.

---

## 5. Penempatan Iklan (Visual & Layout Rules)

Merujuk kebijakan di [PRD.md](./PRD.md#L94-L106), aturan tata letak UI iklan:
- Wajib memiliki label teks **“Iklan”**, pemisah ruang/garis yang jelas, dan ruang berukuran terencana (menjaga CLS). Jika nonaktif/gagal/tanpa consent, kontainer runtuh tanpa menyisakan ruang kosong besar.
- **Placement diizinkan:** (1) satu slot *in-content* di antara bagian artikel panjang (bukan sebelum H1 atau memotong paragraf), (2) satu slot *sidebar* desktop jika lebar memadai (hilang di mobile), (3) pemisah antar kelompok hasil katalog (bukan di dalam filter atau menyerupai item katalog). **Dilarang:** *interstitial* yang menutupi layar mobile, atau penempatan dekat tombol *Salin*, *Unduh*, dan navigasi bab.

---

## 6. Anti-Slop DURING & Delivery Gate

Rujukan sumber: `https://github.com/miqdadbadjuber/anti-slop` · **dipin ke tag `v4.1.0`, commit `aff9f88931fd0b168d4d350e6a94c17cd9682c7e`** (diverifikasi 2026-12-12 lewat `git ls-remote`; tag ini juga HEAD upstream saat itu). Cek tag baru sebelum tiap milestone UI (M3, M4, M5, M6, M7) dan catat bila pin berubah.

**Ringkasan Kriteria Lolos Lokal (Delivery Gate):**
Untuk setiap halaman baru/perubahan UI, laporan penyelesaian wajib menyertakan bukti `PASS/FAIL` pada 4 pilar:
1. **Structure & Direction:** sesuai Editorial Digital, bukan template SaaS/AI generik, konten dominan, kartu tidak seragam paksa, copy spesifik tanpa klaim palsu.
2. **Visual & Tokens:** seluruh warna/tipografi/spacing merujuk `:root` token, bebas dekorasi/animasi tanpa fungsi, `prefers-reduced-motion` aktif.
3. **Responsive:** lolos uji reflow pada 5 rentang viewport (`<=479px` s.d. `>=1280px`), nol overflow tak disengaja, tabel/diagram layak di mobile, tap target ≥ 44×44px.
4. **Accessibility (WCAG 2.2 AA):** seluruh alur dapat dioperasikan keyboard, *focus-visible* jelas, rasio kontras lolos, label form & heading semantik, status dinamis diumumkan *screen reader*, warna bukan satu-satunya penanda.
