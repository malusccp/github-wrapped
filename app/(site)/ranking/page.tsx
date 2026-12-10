import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Ranking' }

// /ranking — rota estática. As listas (mais vistos e mais reagidos, cada uma
// no seu <Suspense>) chegam na Etapa 6.
export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <h1 className="text-4xl font-black tracking-tight">Ranking</h1>
      <p className="mt-2 text-neutral-400">Wrappeds mais vistos e mais reagidos.</p>
    </main>
  )
}
