import 'server-only'

import { getRepos, getUser, searchUsers } from './github'
import { anoEm, topLinguagens, totalEstrelas } from './metrics'
import type { Gemeo, GitHubRepo, GitHubUser } from './types'

// "Seu outro eu": alguém que programa parecido com você.
// Critério: mesma linguagem nº 1, conta criada no mesmo ano e quantidade
// parecida de repositórios. Se ninguém aparece, os filtros vão afrouxando.
// Custa poucas chamadas (1 a 3 buscas, até 4 perfis e 1 lista de repositórios)
// e só roda ao gerar ou atualizar o Wrapped; o resultado fica salvo no banco.

const MAX_PERFIS = 4

export async function encontrarGemeo(user: GitHubUser, repos: GitHubRepo[]): Promise<Gemeo | null> {
  const minhas = topLinguagens(repos, 100)
  if (minhas.length === 0) return null
  const lingua = minhas[0].nome
  const ano = anoEm(user.created_at)
  const n = user.public_repos
  const faixa = `repos:${Math.max(1, Math.floor(n / 2))}..${n * 2 + 5}`

  const buscas = [
    `language:"${lingua}" created:${ano}-01-01..${ano}-12-31 ${faixa} type:user`,
    `language:"${lingua}" ${faixa} type:user`,
    `language:"${lingua}" repos:>3 type:user`,
  ]

  try {
    for (const q of buscas) {
      const candidatos = (await searchUsers(q)).filter((l) => l.toLowerCase() !== user.login.toLowerCase())
      if (candidatos.length === 0) continue

      // Prefere quem preencheu a cidade no perfil (a tela mostra "perto de…").
      let escolhido: GitHubUser | null = null
      for (const login of candidatos.slice(0, MAX_PERFIS)) {
        const perfil = await getUser(login)
        if (!perfil) continue
        escolhido ??= perfil
        if (perfil.location) {
          escolhido = perfil
          break
        }
      }
      if (escolhido) return await montar(escolhido, minhas)
    }
  } catch {
    // Limite da API ou erro: o Wrapped sai sem o outro eu, mas sai.
  }
  return null
}

async function montar(gemeo: GitHubUser, minhas: ReturnType<typeof topLinguagens>): Promise<Gemeo> {
  const reposDele = await getRepos(gemeo.login)
  const deles = topLinguagens(reposDele, 100)

  // Linguagem em comum: a que mais pesa somando os dois lados.
  let comum: Gemeo['comum'] = null
  for (const m of minhas) {
    const g = deles.find((d) => d.nome === m.nome)
    if (g && (!comum || m.percentual + g.percentual > comum.voce + comum.gemeo)) {
      comum = { nome: m.nome, voce: m.percentual, gemeo: g.percentual }
    }
  }

  // Todas em comum, ordenadas pelo peso somado dos dois lados.
  const emComum = minhas
    .flatMap((m) => {
      const g = deles.find((d) => d.nome === m.nome)
      return g ? [{ nome: m.nome, peso: m.percentual + g.percentual }] : []
    })
    .sort((a, b) => b.peso - a.peso)
    .map((x) => x.nome)

  // Dica: a linguagem mais usada pelo outro eu que você nunca usou.
  const usadas = new Set(minhas.map((m) => m.nome))
  const d = deles.find((x) => !usadas.has(x.nome))

  return {
    local: gemeo.location?.trim() || null,
    entrouEm: gemeo.created_at,
    repositorios: gemeo.public_repos,
    seguidores: gemeo.followers,
    estrelas: totalEstrelas(reposDele),
    comum,
    emComum,
    dica: d ? { nome: d.nome, percentual: d.percentual } : null,
  }
}
