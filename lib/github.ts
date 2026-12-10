import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import type { GitHubEvent, GitHubRepo, GitHubUser } from './types'

const API = 'https://api.github.com'

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  if (process.env.GITHUB_TOKEN) {
    h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  return h
}

// Resultado de uma busca. A parte cacheada DEVOLVE a falha em vez de lançar:
// em produção, um erro lançado de dentro de 'use cache' chega ao chamador sem
// a mensagem original (vira um erro genérico com digest).
type Resposta<T> =
  | { ok: true; dados: T }
  | { ok: false; tipo: 'nao-encontrado' | 'limite' | 'erro'; mensagem: string }

async function buscar<T>(path: string): Promise<Resposta<T>> {
  const res = await fetch(`${API}${path}`, { headers: headers() })

  if (res.status === 404) {
    return { ok: false, tipo: 'nao-encontrado', mensagem: 'Não encontrado no GitHub.' }
  }

  if (res.status === 403 || res.status === 429) {
    const reset = res.headers.get('x-ratelimit-reset')
    const quando = reset
      ? ` Tente de novo depois das ${new Date(Number(reset) * 1000).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })}.`
      : ''
    return { ok: false, tipo: 'limite', mensagem: `Limite de requisições da API do GitHub atingido.${quando}` }
  }

  if (!res.ok) {
    return { ok: false, tipo: 'erro', mensagem: `Erro ${res.status} ao consultar a API do GitHub.` }
  }

  return { ok: true, dados: (await res.json()) as T }
}

async function buscarPaginas<T>(path: string, maxPaginas: number): Promise<Resposta<T[]>> {
  const todos: T[] = []
  for (let pagina = 1; pagina <= maxPaginas; pagina++) {
    const sep = path.includes('?') ? '&' : '?'
    const r = await buscar<T[]>(`${path}${sep}per_page=100&page=${pagina}`)
    if (!r.ok) return pagina === 1 ? r : { ok: true, dados: todos }
    todos.push(...r.dados)
    if (r.dados.length < 100) break
  }
  return { ok: true, dados: todos }
}

// Quanto tempo guardar no cache depende do resultado:
// sucesso → horas; usuário inexistente → minutos; limite/erro → segundos
// (o perfil 'seconds' expira em 1 minuto, então a falha não fica presa).
function tempoDeVida(r: Resposta<unknown>) {
  if (r.ok) cacheLife('hours')
  else if (r.tipo === 'nao-encontrado') cacheLife('minutes')
  else cacheLife('seconds')
}

// ---- Funções cacheadas ----
// 'use cache' guarda o retorno; o argumento (usuario) faz parte da chave.
// cacheTag marca a entrada para o botão "Atualizar" poder invalidar com
// updateTag(`github-${usuario}`).

async function userCacheado(usuario: string): Promise<Resposta<GitHubUser>> {
  'use cache'
  cacheTag(`github-${usuario}`)
  const r = await buscar<GitHubUser>(`/users/${encodeURIComponent(usuario)}`)
  tempoDeVida(r)
  if (!r.ok) return r
  // Guarda só os campos usados: a resposta do GitHub tem dezenas de campos.
  const u = r.dados
  return {
    ok: true,
    dados: {
      login: u.login,
      name: u.name,
      avatar_url: u.avatar_url,
      html_url: u.html_url,
      bio: u.bio,
      public_repos: u.public_repos,
      followers: u.followers,
      created_at: u.created_at,
      location: u.location,
    },
  }
}

// Até 300 repositórios (3 páginas). Basta para quase todo mundo.
async function reposCacheados(usuario: string): Promise<Resposta<GitHubRepo[]>> {
  'use cache'
  cacheTag(`github-${usuario}`)
  const r = await buscarPaginas<GitHubRepo>(`/users/${encodeURIComponent(usuario)}/repos?type=owner`, 3)
  tempoDeVida(r)
  if (!r.ok) return r
  return {
    ok: true,
    dados: r.dados.map((x) => ({
      name: x.name,
      description: x.description,
      html_url: x.html_url,
      language: x.language,
      stargazers_count: x.stargazers_count,
      fork: x.fork,
      created_at: x.created_at,
    })),
  }
}

// A API de eventos só guarda os últimos 30 dias e no máximo 300 eventos.
async function eventosCacheados(usuario: string): Promise<Resposta<GitHubEvent[]>> {
  'use cache'
  cacheTag(`github-${usuario}`)
  const r = await buscarPaginas<GitHubEvent>(`/users/${encodeURIComponent(usuario)}/events/public`, 3)
  tempoDeVida(r)
  if (!r.ok) return r
  return { ok: true, dados: r.dados.map((e) => ({ type: e.type, created_at: e.created_at })) }
}

// Busca de usuários (para achar o "outro eu"). Devolve só os logins.
// A busca tem limite próprio (30 por minuto com token), por isso o cache.
async function buscaCacheada(q: string): Promise<Resposta<string[]>> {
  'use cache'
  const r = await buscar<{ items: { login: string; type: string }[] }>(
    `/search/users?q=${encodeURIComponent(q)}&per_page=10`,
  )
  tempoDeVida(r)
  if (!r.ok) return r
  return { ok: true, dados: r.dados.items.filter((i) => i.type === 'User').map((i) => i.login) }
}

// ---- API pública do módulo ----
// Fora do cache, a falha vira o comportamento esperado pelo resto do app:
// 404 → null / lista vazia; limite ou erro → lança Error com a mensagem
// (aqui a mensagem é preservada e chega ao error.tsx ou à Server Action).

function desembrulhar<T>(r: Resposta<T>, seNaoEncontrado: T): T {
  if (r.ok) return r.dados
  if (r.tipo === 'nao-encontrado') return seNaoEncontrado
  throw new Error(r.mensagem)
}

export async function getUser(usuario: string): Promise<GitHubUser | null> {
  return desembrulhar<GitHubUser | null>(await userCacheado(usuario.toLowerCase()), null)
}

export async function getRepos(usuario: string): Promise<GitHubRepo[]> {
  return desembrulhar(await reposCacheados(usuario.toLowerCase()), [])
}

export async function searchUsers(q: string): Promise<string[]> {
  return desembrulhar(await buscaCacheada(q), [])
}

export async function getEvents(usuario: string): Promise<GitHubEvent[]> {
  return desembrulhar(await eventosCacheados(usuario.toLowerCase()), [])
}
