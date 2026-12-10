import { NextResponse, type NextRequest } from 'next/server'
import { getReactionCounts, getWrapped } from '@/lib/wrapped'
import { usuarioValido } from '@/lib/validacao'

// GET /api/wrapped/[usuario]
// Devolve o Wrapped salvo em JSON (dados calculados, visualizações e
// reações), ou 404 se ele não existe. Lê pelas mesmas funções cacheadas das
// páginas, então não vai ao GitHub nem gera nada.
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/wrapped/[usuario]'>) {
  const { usuario } = await ctx.params

  if (!usuarioValido(usuario)) {
    return NextResponse.json({ erro: 'Nome de usuário inválido.' }, { status: 400 })
  }

  const wrapped = await getWrapped(usuario)
  if (!wrapped) {
    return NextResponse.json({ erro: `Não existe Wrapped para "${usuario}".` }, { status: 404 })
  }

  const reacoes = await getReactionCounts(wrapped.id, wrapped.username)

  return NextResponse.json({
    username: wrapped.username,
    year: wrapped.year,
    views: wrapped.views,
    reactions: reacoes,
    updated_at: wrapped.updated_at,
    data: wrapped.data,
  })
}
