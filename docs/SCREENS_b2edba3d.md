# SCREENS.md — Spesifikasi Layar MVP (M1)

> Versi 1.3 · mengacu pada [DESIGN.md](./DESIGN.md). Prototipe: `prototype/index.html` (hash route). Semua konten prototipe adalah contoh tata letak, bukan entri terverifikasi.

Urutan blok di bawah berlaku untuk semua lebar. Perbedaan per rentang viewport ditulis di kolom Reflow.

| Layar | Route prototipe | Urutan blok | Reflow | State wajib |
|---|---|---|---|---|
| Homepage (MVP) | `#/` | Header → hero + pencarian → 2 pintu modul → prompt pilihan (daftar editorial) → footer | Pintu modul 2 kolom ≥ 20rem per kolom, lalu menumpuk | Fokus pada pintu; tanpa modul M5–M7 |
| Homepage (penuh) | — *(spesifikasi saja)* | Sama, ditambah satu pintu per modul aktif dan satu kurasi per modul | Grid pintu `auto-fit`; tidak ada slot kosong untuk modul belum aktif | Dibuka bertahap M5–M7 |
| Katalog | `#/prompt`, `#/alat` | Breadcrumb → H1 → filter + jumlah hasil → daftar | ≥ 1024px filter di samping, terbuka. Di bawahnya filter ringkas yang bisa dibuka (state tetap saat ditutup) | Filter aktif, reset, hasil kosong, jumlah hasil diumumkan (`role=status`) |
| Pencarian | `#/cari/<kata>` | H1 dengan kata cari → grup per modul dengan jumlah hasil | Satu kolom baca 72ch | Kosong: saran ke dua katalog. Tanpa iklan |
| Detail Prompt + Builder | `#/prompt/<id>` | Breadcrumb → H1 + kategori → form variabel → pratinjau mono → **Salin prompt** | Field `auto-fit` ≥ 14rem | Pratinjau langsung per ketikan; salin berhasil, salin gagal (teks dipilih + petunjuk manual) |
| Detail AI Tool | `#/alat/<id>` | Breadcrumb → H1 → status verifikasi → harga dan paket gratis → catatan privasi → tautan resmi eksternal | Satu kolom baca | Belum diverifikasi (peringatan), kedaluwarsa (belum diprototipekan), data kosong = “belum tersedia” |
| Consent | semua halaman | Banner bawah: teks + Terima, Tolak non-esensial, Atur (tiga tombol berukuran sama) | Tombol membungkus ke baris baru di layar sempit | Dialog Atur (`<dialog>` modal, Esc menutup); pilihan disimpan lokal |
| Legal / Error | `#/legal`, rute tak dikenal | H1 → teks 72ch → tautan pemulihan | Satu kolom | 404 punya dua tautan keluar; bebas iklan |
| Admin / CMS | — | UI bawaan Payload. Tidak ada kustomisasi di M1 | — | Pratinjau editorial dan form `AdConfig` memakai komponen bawaan; ditinjau ulang di M2 |

## Aturan lintas layar

- Satu `<h1>` per halaman. Setelah pindah route, fokus dipindah ke `<main>` dan `document.title` diperbarui.
- Link lewati-ke-konten pertama dalam urutan Tab. Header lengket tidak menutup elemen yang difokus (`scroll-padding-top`).
- Tap target minimal 44×44px untuk tombol, tautan navigasi, input, dan baris filter (kotak centang 24px berada di dalam label setinggi 44px).
- Slot iklan tidak digambar di prototipe; aturan penempatan ada di `DESIGN.md` §5.
