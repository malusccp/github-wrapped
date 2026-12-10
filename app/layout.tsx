import type { Metadata } from 'next'
import { Bricolage_Grotesque, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import './globals.css'

// next/font baixa a fonte no build e serve do próprio domínio:
// sem requisição ao Google no navegador e sem "pulo" de layout.
// Bricolage Grotesque: títulos de cartaz. Space Grotesk: texto.
// JetBrains Mono: números e o "terminal".
const titulo = Bricolage_Grotesque({
  variable: '--font-titulo',
  subsets: ['latin'],
})

const texto = Space_Grotesk({
  variable: '--font-texto',
  subsets: ['latin'],
})

const mono = JetBrains_Mono({
  variable: '--font-mono-dev',
  subsets: ['latin'],
})

// metadata do layout raiz vale para todas as páginas.
// O template permite que cada página defina só o próprio título.
export const metadata: Metadata = {
  title: {
    default: 'GitHub Wrapped',
    template: '%s · GitHub Wrapped',
  },
  description: 'Sua retrospectiva do GitHub em telas, no estilo stories.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="pt-BR"
      className={`${titulo.variable} ${texto.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="grao flex min-h-full flex-col">{children}</body>
    </html>
  )
}
