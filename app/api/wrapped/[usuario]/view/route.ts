import { revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { getWrapped, incrementViews } from '@/lib/wrapped'
import { usuarioValido } from '@/lib/validacao'

// POST /api/wrapped/[usuario]/view
// Soma 1 visualização ao Wrapped. O player chama uma vez quando abre.
// A soma é feita no banco (função increment_views), então duas visitas ao
// mesmo tempo não se perdem.
export async function POST(_req: NextRequest, ctx: RouteContext<'/api/wrapped/[usuario]/view'>) {
  const { usuario } = await ctx.params

  if (!usuarioValido(usuario)) {
    return NextResponse.json({ erro: 'Nome de usuário inválido.' }, { status: 400 })
  }

  const wrapped = await getWrapped(usuario)
  if (!wrapped) {
    return NextResponse.json({ erro: `Não existe Wrapped para "${usuario}".` }, { status: 404 })
  }

  try {
    await incrementViews(wrapped.id)
  } catch {
    return NextResponse.json({ erro: 'Não foi possível registrar a visualização.' }, { status: 500 })
  }

  // updateTag só funciona em Server Actions. Em Route Handler usa-se
  // revalidateTag com o perfil 'max': o ranking é marcado como velho e a
  // próxima visita recebe o conteúdo atual enquanto ele é refeito por trás.
  revalidateTag('ranking', 'max')

  return NextResponse.json({ ok: true })
}
