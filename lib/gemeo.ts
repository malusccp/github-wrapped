import 'server-only'

import { getRepos, getUser, searchUsers } from './github'
import { anoEm, topLinguagens, totalEstrelas } from './metrics'
import type { Gemeo, GitHubRepo, GitHubUser } from './types'

// "Seu outro eu": alguém que programa parecido com você.
// Critério: mesma linguagem nº 1, conta criada no mesmo ano e quantidade
// parecida de repositórios. Se ninguém aparece, os filtros vão afrouxando.
// Custa poucas chamadas (1 a 3 buscas, até 4 perfis e 1 lista de repositórios)
// e só roda ao gerar ou atualizar o Wrapped; o resultado fica salvo no banco.

const MAX_PERFIS = 10 // perfis consultados no máximo, somando as buscas

// O campo "location" do GitHub é texto livre: tem endereço completo,
// "Earth", "localhost", emoji… Só vale como cidade algo no formato
// "Cidade" ou "Cidade, País" (até 3 partes curtas, só letras).
const SEM_SENTIDO = /\b(earth|world|worldwide|internet|remote|everywhere|planet|localhost|home|mars|moon|universe)\b/i

export function localValido(local: string | null): string | null {
  const texto = local?.trim().replace(/\s+/g, ' ')
  if (!texto || texto.length > 40 || SEM_SENTIDO.test(texto)) return null
  const partes = texto.split(',').map((p) => p.trim())
  if (partes.length > 3) return null
  const ok = partes.every((p) => p.length >= 2 && p.length <= 25 && /^[\p{L}][\p{L} .'-]*$/u.test(p))
  return ok ? partes.join(', ') : null
}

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

  // Passa pelas buscas (da mais exigente para a mais solta) até achar alguém
  // com uma cidade de verdade no perfil (a tela mostra "perto de…"). Se
  // ninguém tiver, fica com o primeiro candidato, sem cidade.
  let reserva: GitHubUser | null = null
  let perfisVistos = 0
  try {
    busca: for (const q of buscas) {
      const candidatos = (await searchUsers(q)).filter((l) => l.toLowerCase() !== user.login.toLowerCase())
      for (const login of candidatos) {
        if (perfisVistos++ >= MAX_PERFIS) break busca
        const perfil = await getUser(login)
        if (!perfil) continue
        reserva ??= perfil
        if (localValido(perfil.location)) return await montar(perfil, minhas)
      }
    }
    if (reserva) return await montar(reserva, minhas)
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

  return {
    local: localValido(gemeo.location),
    entrouEm: gemeo.created_at,
    repositorios: gemeo.public_repos,
    seguidores: gemeo.followers,
    estrelas: totalEstrelas(reposDele),
    comum,
    emComum,
  }
}
