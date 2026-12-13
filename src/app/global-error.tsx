'use client'

import Link from 'next/link'
import './(public)/globals.css'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body>
        <main id="main">
          <div className="wrap">
            <div className="reading">
              <h1>Terjadi gangguan pada situs</h1>
              <p>
                Sistem tidak dapat memproses permintaan Anda saat ini. Silakan coba lagi atau kembali ke
                beranda.
              </p>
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
          </div>
        </main>
      </body>
    </html>
  )
}
