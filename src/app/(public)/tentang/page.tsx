import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumb } from '@/components/Breadcrumb'
import { pageMetadata } from '@/lib/seo'

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Tentang RuangAI',
    description: 'Informasi tentang portal RuangAI, tujuan, dan cakupan modul publik.',
    path: '/tentang',
  })
}

export default function TentangPage() {
  return (
    <article className="reading">
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Tentang' }]} />
      <h1>Tentang RuangAI</h1>
      <p>
        RuangAI adalah portal informasi berbahasa Indonesia yang menghimpun templat prompt dan direktori alat
        kecerdasan buatan untuk pelajar, mahasiswa, guru, serta masyarakat umum.
      </p>
      <p>
        Seluruh konten publik dapat dibuka tanpa akun pengunjung. RuangAI tidak menjalankan model AI sendiri
        dan tidak menyediakan layanan pemrosesan data atau percakapan AI di server.
      </p>
      <p>
        Pada tahap saat ini, modul yang tersedia mencakup <Link href="/prompt-library">Prompt Library</Link>{' '}
        dan <Link href="/ai-directory">AI Directory</Link>. Setiap entri dikelola secara editorial dan
        disertai keterangan batasan yang jelas.
      </p>
    </article>
  )
}
