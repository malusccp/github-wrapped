import { Suspense } from 'react'
import type { Metadata } from 'next'
import {
  ListaEsqueleto,
  ListaWrappeds,
  metricaReacoes,
  metricaViews,
} from '@/components/ListaWrappeds'
import { getMaisReagidos, getMaisVistos } from '@/lib/wrapped'

export const metadata: Metadata = { title: 'Ranking' }

// /ranking — rota estática com duas listas em <Suspense> independentes.
// Os dados vêm de funções com 'use cache' + cacheTag('ranking'): reações e
// Wrappeds novos invalidam a tag; visualizações (Etapa 8) também.
export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <h1 className="text-4xl font-black tracking-tight">Ranking</h1>
      <p className="mt-2 text-neutral-400">Wrappeds mais vistos e mais reagidos.</p>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">👀 Mais vistos</h2>
          <Suspense fallback={<ListaEsqueleto linhas={10} />}>
            <MaisVistos />
          </Suspense>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">🔥 Mais reagidos</h2>
          <Suspense fallback={<ListaEsqueleto linhas={10} />}>
            <MaisReagidos />
          </Suspense>
        </section>
      </div>
    </main>
  )
}

async function MaisVistos() {
  const itens = await getMaisVistos(10)
  return <ListaWrappeds itens={itens} metrica={metricaViews} numerada />
}

async function MaisReagidos() {
  const itens = (await getMaisReagidos(10)).filter((i) => i.total_reactions > 0)
  return (
    <ListaWrappeds
      itens={itens}
      metrica={metricaReacoes}
      numerada
      vazio="Ninguém reagiu ainda. Seja a primeira pessoa!"
    />
  )
}
