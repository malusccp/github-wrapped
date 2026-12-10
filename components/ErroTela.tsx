'use client'

import { useEffect } from 'react'
import Link from 'next/link'

// Conteúdo dos error.tsx. Error boundaries precisam ser Client Components.
// Em produção a mensagem de um erro do servidor chega genérica (para não
// vazar detalhes); só o `digest` permite achar o erro nos logs do servidor.
export function ErroTela({
  error,
  retry,
  titulo = 'Algo deu errado',
}: {
  error: unknown
  retry: () => void
  titulo?: string
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined

  return (
    <main role="alert" className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pb-16 text-center">
      <p className="text-7xl">⚠️</p>
      <h1 className="text-3xl font-black">{titulo}</h1>
      <p className="max-w-md text-neutral-400">
        Não conseguimos carregar os dados agora. Pode ser uma instabilidade no banco ou no GitHub. Tente de
        novo em alguns segundos.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-fuchsia-500 px-6 py-3 font-bold text-white hover:bg-fuchsia-400"
        >
          Tentar de novo
        </button>
        <Link href="/" className="rounded-full border border-neutral-700 px-6 py-3 font-semibold hover:bg-neutral-900">
          Início
        </Link>
      </div>
      {digest && <p className="text-xs text-neutral-600">Código do erro: {digest}</p>}
    </main>
  )
}
