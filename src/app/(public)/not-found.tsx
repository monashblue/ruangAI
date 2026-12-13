import Link from 'next/link'

export default function PublicNotFound() {
  return (
    <div className="reading">
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamat ini tidak tersedia atau sudah dipindahkan.</p>
      <div className="recovery-links">
        <Link className="btn" href="/">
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
