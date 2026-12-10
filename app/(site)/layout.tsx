import Link from 'next/link'

// Layout do route group (site). O "(site)" organiza as pastas mas não aparece
// na URL: app/(site)/ranking/page.tsx continua sendo /ranking.
// Tudo que está dentro do grupo ganha este cabeçalho.
export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <header className="flex items-center justify-between px-6 py-4 text-sm">
        <Link href="/" className="font-semibold tracking-tight">
          GitHub <span className="text-fuchsia-400">Wrapped</span>
        </Link>
        <nav className="flex gap-4 text-neutral-400">
          <Link href="/" className="hover:text-white">
            Início
          </Link>
          <Link href="/ranking" className="hover:text-white">
            Ranking
          </Link>
        </nav>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </>
  )
}
