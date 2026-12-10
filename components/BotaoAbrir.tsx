'use client'

import Link from 'next/link'
import { ligarSom } from '@/lib/som'

// "Abrir o presente": além de ir para a 1ª tela, liga a música de fundo.
// Precisa ser no clique, porque o navegador só libera áudio depois de um
// gesto da pessoa.
export function BotaoAbrir({
  href,
  className,
  style,
  children,
}: {
  href: string
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  return (
    <Link href={href} onClick={ligarSom} className={className} style={style}>
      {children}
    </Link>
  )
}
