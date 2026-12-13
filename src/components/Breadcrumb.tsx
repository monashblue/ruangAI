import Link from 'next/link'
import { type BreadcrumbEntry, breadcrumbLd, jsonLd } from '@/lib/seo'

export function Breadcrumb({ items }: { items: BreadcrumbEntry[] }) {
  const ld = breadcrumbLd(items)

  return (
    <>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: jsonLd escapes all '<' characters */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <nav className="crumb" aria-label="Breadcrumb">
        <ol>
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1
            return (
              <li key={`${item.path ?? 'current'}-${item.name}`}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                {isLast || !item.path ? (
                  <span aria-current={isLast ? 'page' : undefined}>{item.name}</span>
                ) : (
                  <Link href={item.path}>{item.name}</Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
