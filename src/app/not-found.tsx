import PublicLayout from './(public)/layout'
import PublicNotFound from './(public)/not-found'

export const metadata = {
  title: 'Halaman tidak ditemukan · RuangAI',
  robots: { index: false, follow: false },
}

export default function RootNotFound() {
  return (
    <PublicLayout>
      <PublicNotFound />
    </PublicLayout>
  )
}
