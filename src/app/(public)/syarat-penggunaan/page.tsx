import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { pageMetadata } from '@/lib/seo'

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Syarat Penggunaan',
    description: 'Ketentuan penggunaan templat prompt dan informasi direktori alat AI di RuangAI.',
    path: '/syarat-penggunaan',
  })
}

export default function SyaratPenggunaanPage() {
  return (
    <article className="reading">
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Syarat Penggunaan' }]} />
      <h1>Syarat Penggunaan</h1>
      <p className="warn">Draf. Belum ditinjau ahli hukum.</p>

      <p>
        Seluruh materi di RuangAI disediakan untuk tujuan informasi dan pembelajaran. Anda dapat menyalin dan
        menyesuaikan templat prompt untuk kebutuhan belajar, pengajaran, atau pekerjaan sehari-hari.
      </p>
      <p>
        Informasi harga, kuota gratis, dan ketersediaan layanan AI pihak ketiga dapat berubah sewaktu-waktu
        oleh penyedianya. Periksa kembali ketentuan pada situs resmi penyedia layanan sebelum menggunakan alat
        tersebut untuk data sensitif atau kebutuhan akademik tertentu.
      </p>
    </article>
  )
}
