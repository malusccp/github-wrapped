import { notFound } from 'next/navigation'
import { getWrapped } from '@/lib/wrapped'
import { telaValida, type SlugTela } from '@/lib/telas'
import type { WrappedRow } from '@/lib/types'
import { NovaVisita } from '@/components/NovaVisita'
import {
  TelaDestaque,
  TelaConexao,
  TelaGemeo,
  TelaLinguagens,
  TelaMensagem,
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
  gemeo: TelaGemeo,
  conexao: TelaConexao,
  mensagem: TelaMensagem,
  destaque: TelaDestaque,
  ritmo: TelaRitmo,
  resumo: TelaResumo,
}

// /[usuario]/[tela] — dois segmentos dinâmicos.
// Lê do banco (não do GitHub): as métricas já foram calculadas ao gerar.
// Pode ler params direto: o loading.tsx desta pasta é o <Suspense> em volta.
export default async function TelaPage({ params }: PageProps<'/[usuario]/[tela]'>) {
  const { usuario, tela } = await params
  if (!telaValida(tela)) notFound()

  const wrapped = await getWrapped(usuario)
  if (!wrapped) notFound()

  const Componente = COMPONENTES[tela]
  // NovaVisita: ao voltar para esta tela, ela recomeça (quiz sem resposta).
  return (
    <NovaVisita>
      <Componente wrapped={wrapped} />
    </NovaVisita>
  )
}
