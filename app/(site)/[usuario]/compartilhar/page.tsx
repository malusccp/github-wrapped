import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Compartilhar } from '@/components/Compartilhar'

export const metadata: Metadata = { title: 'Compartilhar' }

// Página completa de /[usuario]/compartilhar. Aparece quando o link é aberto
// direto (colado no navegador ou F5). Vindo do Resumo por <Link>, quem
// aparece é o modal em @modal/(.)compartilhar.
export default function CompartilharPage({ params }: PageProps<'/[usuario]/compartilhar'>) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 py-10">
      <Suspense fallback={<p className="text-neutral-400">Carregando…</p>}>
        {params.then(({ usuario }) => (
          <>
            <Compartilhar usuario={usuario} />
            <Link href={`/${usuario}`} className="text-sm text-neutral-400 hover:text-white">
              ← Ver o Wrapped
            </Link>
          </>
        ))}
      </Suspense>
    </main>
  )
}
