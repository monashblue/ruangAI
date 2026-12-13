import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { pageMetadata } from '@/lib/seo'

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Kebijakan Editorial',
    description: 'Standar kurasi, alur penyuntingan, verifikasi alat AI, dan kemandirian editorial RuangAI.',
    path: '/kebijakan-editorial',
  })
}

export default function KebijakanEditorialPage() {
  return (
    <article className="reading">
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Kebijakan Editorial' }]} />
      <h1>Kebijakan Editorial</h1>

      <h2>Alur penulisan dan penerbitan</h2>
      <p>
        Setiap konten di RuangAI melewati empat tahap status yang tercatat di sistem: <strong>draft</strong>,{' '}
        <strong>review</strong>, <strong>terbit</strong>, dan <strong>arsip</strong>. Konten baru selalu
        dimulai sebagai draf, ditinjau terlebih dahulu, dan hanya dapat diterbitkan oleh admin.
      </p>

      <h2>Verifikasi alat AI dan batasan paket gratis</h2>
      <p>
        Setiap entri di AI Directory wajib memiliki tanggal verifikasi sebelum dapat diterbitkan dan
        dijadwalkan untuk ditinjau ulang secara berkala. Penjelasan layanan yang menyebutkan akses gratis
        selalu disertai rincian batasannya.
      </p>

      <h2>Kemandirian penempatan konten</h2>
      <p>
        RuangAI tidak menerima bayaran untuk penempatan, peringkat, atau rekomendasi konten di Prompt Library
        maupun AI Directory. Koreksi terhadap informasi yang keliru atau sudah berubah diperbarui langsung
        melalui CMS beserta catatan waktunya.
      </p>
    </article>
  )
}
