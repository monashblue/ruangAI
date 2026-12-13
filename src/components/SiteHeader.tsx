'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const inPrompts = pathname === '/prompt-library' || pathname.startsWith('/prompt-library/')
  const inDirectory = pathname === '/ai-directory' || pathname.startsWith('/ai-directory/')

  return (
    <header className="top">
      <div className="wrap bar">
        <Link href="/" className="brand">
          RuangAI
        </Link>

        <button
          type="button"
          className="btn alt menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Tutup menu' : 'Menu'}
        </button>

        <nav
          id="primary-nav"
          className="primary-nav"
          aria-label="Utama"
          data-open={menuOpen ? 'true' : 'false'}
        >
          <ul>
            <li>
              <Link
                href="/prompt-library"
                aria-current={inPrompts ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Prompt Library
              </Link>
            </li>
            <li>
              <Link
                href="/ai-directory"
                aria-current={inDirectory ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                AI Directory
              </Link>
            </li>
          </ul>
        </nav>

        <search className="header-search">
          <form className="s" action="/cari" method="get">
            <label className="sr" htmlFor="header-search-input">
              Cari
            </label>
            <input
              id="header-search-input"
              name="q"
              type="search"
              maxLength={100}
              placeholder="Cari prompt atau alat"
              autoComplete="off"
            />
            <button type="submit" className="btn">
              Cari
            </button>
          </form>
        </search>
      </div>
    </header>
  )
}
