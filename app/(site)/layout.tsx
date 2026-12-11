import Link from 'next/link'

// Layout do route group (site). O "(site)" organiza as pastas mas não aparece
// na URL: app/(site)/ranking/page.tsx continua sendo /ranking.
// Tudo que está dentro do grupo ganha este cabeçalho (o player de stories
// fica em tela cheia por cima dele).
export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-3 font-mono text-sm">
        <Link href="/" className="flex items-center gap-2 py-3 font-bold">
          <span aria-hidden className="grid grid-cols-2 gap-[2px]">
            <span className="h-2 w-2 rounded-[2px] bg-limao" />
            <span className="h-2 w-2 rounded-[2px] bg-limao/40" />
            <span className="h-2 w-2 rounded-[2px] bg-limao/70" />
            <span className="h-2 w-2 rounded-[2px] bg-limao" />
          </span>
          github_wrapped
        </Link>
        <nav className="flex gap-2 text-creme/60">
          <Link href="/" className="px-2 py-3 hover:text-limao">
            início
          </Link>
          <Link href="/ranking" className="px-2 py-3 hover:text-limao">
            ranking
          </Link>
        </nav>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </>
  )
}
