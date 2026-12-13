'use client'

import Link from 'next/link'

export default function PublicError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="reading">
      <h1>Terjadi gangguan pada halaman ini</h1>
      <p>Halaman tidak dapat ditampilkan saat ini. Silakan muat ulang atau buka halaman lain.</p>
      <div className="recovery-links">
        <button type="button" className="btn" onClick={() => reset()}>
          Coba muat ulang
        </button>
        <Link className="btn alt" href="/">
          Kembali ke beranda
        </Link>
        <Link className="btn alt" href="/prompt-library">
          Buka Prompt Library
        </Link>
        <Link className="btn alt" href="/ai-directory">
          Buka AI Directory
        </Link>
      </div>
    </div>
  )
}
