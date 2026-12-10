import { Suspense } from 'react'
import Link from 'next/link'
import { Compartilhar } from '@/components/Compartilhar'

// Intercepting route: a mesma URL /[usuario]/compartilhar, mas aberta como
// modal por cima da tela atual quando a navegação vem de um <Link>.
// "(.)" = intercepta o segmento "compartilhar" do mesmo nível. O @modal não
// conta como segmento, por isso não é "(..)".
export default function CompartilharModal({ params }: PageProps<'/[usuario]/compartilhar'>) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <Suspense fallback={null}>
        {params.then(({ usuario }) => (
          <>
            {/* Clicar fora fecha: volta para o Resumo, e o @modal cai no [...catchAll] (null). */}
            <Link
              href={`/${usuario}/resumo`}
              aria-label="Fechar"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <div
              role="dialog"
              aria-modal="true"
              className="relative w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl"
            >
              <Link
                href={`/${usuario}/resumo`}
                aria-label="Fechar"
                className="absolute right-4 top-3 text-2xl text-neutral-500 hover:text-white"
              >
                ×
              </Link>
              <Compartilhar usuario={usuario} />
            </div>
          </>
        ))}
      </Suspense>
    </div>
  )
}
