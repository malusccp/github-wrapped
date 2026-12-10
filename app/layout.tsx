import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

// next/font baixa a fonte no build e serve do próprio domínio:
// sem requisição ao Google no navegador e sem "pulo" de layout.
const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
