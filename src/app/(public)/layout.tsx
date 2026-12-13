import Link from 'next/link'
import type React from 'react'
import { ConsentBanner, ConsentSettingsButton } from '@/components/ConsentBanner'
import { SiteHeader } from '@/components/SiteHeader'
import './globals.css'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <a className="skip" href="#main">
          Lewati ke konten utama
        </a>
        <ConsentBanner />
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          <div className="wrap">{children}</div>
        </main>
        <footer className="site-footer">
          <div className="wrap">
            <nav className="footer-nav" aria-label="Informasi dan legal">
              <Link href="/tentang">Tentang</Link>
              <Link href="/kontak">Kontak</Link>
              <Link href="/kebijakan-editorial">Kebijakan Editorial</Link>
              <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>
              <Link href="/syarat-penggunaan">Syarat Penggunaan</Link>
              <ConsentSettingsButton />
            </nav>
            <p className="muted">RuangAI: pustaka prompt dan direktori alat AI berbahasa Indonesia.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
