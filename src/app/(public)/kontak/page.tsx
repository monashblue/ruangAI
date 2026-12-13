import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { getContactEmail } from '@/lib/env'
import { pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Kontak',
    description: 'Saluran kontak editorial RuangAI untuk masukan, koreksi data, dan pertanyaan umum.',
    path: '/kontak',
  })
}

export default function KontakPage() {
  const email = getContactEmail()

  return (
    <article className="reading">
      <Breadcrumb items={[{ name: 'Beranda', path: '/' }, { name: 'Kontak' }]} />
      <h1>Kontak</h1>
      <p>
        Hubungi tim pengelola RuangAI apabila Anda menemukan informasi alat AI yang kedaluwarsa, kekeliruan
        penulisan, atau hal lain terkait isi situs ini.
      </p>
      {email ? (
        <p>
          Alamat email resmi: <a href={`mailto:${email}`}>{email}</a>
        </p>
      ) : (
        <p>Alamat kontak belum diisi.</p>
      )}
    </article>
  )
}
