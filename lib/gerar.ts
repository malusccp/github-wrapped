import 'server-only'

import { getEvents, getRepos, getUser } from './github'
import { calcularWrapped } from './metrics'
import { encontrarGemeo } from './gemeo'
import { saveWrapped } from './wrapped'
import type { WrappedRow } from './types'

// Busca tudo no GitHub, calcula as métricas e grava no banco.
// Devolve null se o usuário não existe no GitHub.
// Será chamada pelas Server Actions gerarWrapped e atualizarWrapped (Etapa 4).
export async function gerarESalvar(usuario: string): Promise<WrappedRow | null> {
  const user = await getUser(usuario)
  if (!user) return null

  const [repos, eventos] = await Promise.all([getRepos(user.login), getEvents(user.login)])
  const agora = new Date()
  const dados = calcularWrapped(user, repos, eventos, agora)
  dados.gemeo = await encontrarGemeo(user, repos)

  return saveWrapped(user.login, dados.novidades.ano, dados)
}
