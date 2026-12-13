import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { pageMetadata } from '@/lib/seo'

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Kebijakan Privasi',
    description: 'Penjelasan mengenai cookie esensial, persetujuan, dan data pencarian di RuangAI.',
    path: '/kebijakan-privasi',
  })
}

export default function KebijakanPrivasiPage() {
  return (
    <article className="reading">
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Kebijakan Privasi' }]} />
      <h1>Kebijakan Privasi</h1>
      <p className="warn">Draf. Belum ditinjau ahli hukum.</p>

      <p>
        Halaman ini menjelaskan secara ringkas bagaimana sistem RuangAI menangani informasi saat Anda
        mengakses situs publik.
      </p>

      <ul className="prose-list">
        <li>Situs ini tidak menyediakan akun atau pendaftaran pengunjung untuk membaca konten publik.</li>
        <li>
          RuangAI memakai cookie atau penyimpanan lokal esensial untuk menyimpan pilihan pengaturan cookie
          Anda.
        </li>
        <li>Iklan dan analitik tambahan tidak dimuat tanpa izin Anda melalui panel pengaturan cookie.</li>
        <li>
          Kata kunci yang Anda ketik pada fitur pencarian diproses untuk menampilkan hasil dan tidak disimpan
          di database.
        </li>
      </ul>

      <p>
        Tautan menuju situs resmi alat AI akan membawa Anda keluar dari RuangAI. Kebijakan privasi
        masing-masing layanan pihak ketiga berlaku saat Anda mengunjungi situs tersebut.
      </p>
    </article>
  )
}
