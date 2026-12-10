'use client'

import { Suspense } from 'react'
import { useParams } from 'next/navigation'
import { TELAS, indiceDaTela } from '@/lib/telas'

// Player de stories. Fica no layout de [tela], então NÃO remonta ao trocar
// de tela: só o {children} muda. Etapa 3 adiciona avanço automático,
// teclado e clique.
export function Player({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-8">
      {/* useParams() lê a URL, que só existe na requisição. Com Cache
          Components ele precisa de <Suspense>; o fallback (barra vazia)
          vai no HTML estático e a barra real entra logo em seguida. */}
      <Suspense fallback={<Barra atual={-1} />}>
        <Controles />
      </Suspense>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  )
}

function Controles() {
  const { tela } = useParams<{ usuario: string; tela: string }>()
  return <Barra atual={indiceDaTela(tela)} />
}

function Barra({ atual }: { atual: number }) {
  return (
    <div className="flex gap-1.5 py-3" aria-label={`Tela ${atual + 1} de ${TELAS.length}`}>
      {TELAS.map((t, i) => (
        <div key={t.slug} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
          <div className={`h-full bg-white ${i <= atual ? 'w-full' : 'w-0'}`} />
        </div>
      ))}
    </div>
  )
}
