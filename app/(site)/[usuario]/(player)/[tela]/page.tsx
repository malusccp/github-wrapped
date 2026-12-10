import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getWrapped } from '@/lib/wrapped'
import { telaValida, type SlugTela } from '@/lib/telas'
import type { WrappedRow } from '@/lib/types'
import {
  TelaDestaque,
  TelaLinguagens,
  TelaNovidades,
  TelaNumeros,
  TelaPersona,
  TelaResumo,
  TelaRitmo,
} from '@/components/telas'

const COMPONENTES: Record<SlugTela, (p: { wrapped: WrappedRow }) => React.ReactNode> = {
  novidades: TelaNovidades,
  persona: TelaPersona,
  numeros: TelaNumeros,
  linguagens: TelaLinguagens,
  destaque: TelaDestaque,
  ritmo: TelaRitmo,
  resumo: TelaResumo,
}

// /[usuario]/[tela] — dois segmentos dinâmicos.
// Lê do banco (não do GitHub): as métricas já foram calculadas ao gerar.
export default function TelaPage({ params }: PageProps<'/[usuario]/[tela]'>) {
  return (
    <Suspense fallback={<div className="flex-1 animate-pulse rounded-3xl bg-neutral-900" />}>
      <Tela params={params} />
    </Suspense>
  )
}

async function Tela({ params }: Pick<PageProps<'/[usuario]/[tela]'>, 'params'>) {
  const { usuario, tela } = await params
  if (!telaValida(tela)) notFound()

  const wrapped = await getWrapped(usuario)
  if (!wrapped) notFound()

  const Componente = COMPONENTES[tela]
  return <Componente wrapped={wrapped} />
}
