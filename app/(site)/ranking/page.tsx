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
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-16 pt-6">
      <p className="font-mono text-sm text-limao">&gt; ranking</p>
      <h1 className="mt-2 font-titulo text-6xl font-extrabold leading-[0.9] tracking-[-0.04em]">
        Quem mais <span className="text-limao">brilhou.</span>
      </h1>
      <p className="mt-3 text-creme/60">Wrappeds mais vistos e mais reagidos.</p>

      <div className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-2">
        <section className="flex flex-col gap-4">
          <h2 className="border-b-2 border-creme pb-2 font-titulo text-3xl font-extrabold tracking-tight">👀 Mais vistos</h2>
          <Suspense fallback={<ListaEsqueleto linhas={10} />}>
            <MaisVistos />
          </Suspense>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="border-b-2 border-creme pb-2 font-titulo text-3xl font-extrabold tracking-tight">🔥 Mais reagidos</h2>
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
