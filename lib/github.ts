import 'server-only'

import type { GitHubEvent, GitHubRepo, GitHubUser } from './types'

// Chamadas à API REST do GitHub. Só rodam no servidor: o 'server-only' acima
// faz o build falhar se algum Client Component importar este arquivo, então o
// GITHUB_TOKEN nunca vai parar no JavaScript do navegador.

const API = 'https://api.github.com'

function headers(): HeadersInit {
  const h: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  // Sem token o limite é 60 req/hora; com token, 5.000.
  if (process.env.GITHUB_TOKEN) {
    h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  return h
}

// Faz o GET e trata os erros da API.
// - 404 → devolve null (usuário não existe; quem chama decide usar notFound()).
// - 403/429 → lança erro, que sobe até o error.tsx mais próximo.
async function githubGet<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API}${path}`, { headers: headers() })

  if (res.status === 404) return null

  if (res.status === 403 || res.status === 429) {
    const reset = res.headers.get('x-ratelimit-reset')
    const quando = reset
      ? ` Tente de novo depois das ${new Date(Number(reset) * 1000).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' })}.`
      : ''
    throw new Error(`Limite de requisições da API do GitHub atingido.${quando}`)
  }

  if (!res.ok) {
    throw new Error(`Erro ${res.status} ao consultar a API do GitHub.`)
  }

  return (await res.json()) as T
}

// Busca páginas de 100 itens até acabar ou chegar em maxPaginas.
async function githubGetPaginas<T>(path: string, maxPaginas: number): Promise<T[] | null> {
  const todos: T[] = []
  for (let pagina = 1; pagina <= maxPaginas; pagina++) {
    const sep = path.includes('?') ? '&' : '?'
    const itens = await githubGet<T[]>(`${path}${sep}per_page=100&page=${pagina}`)
    if (itens === null) return pagina === 1 ? null : todos
    todos.push(...itens)
    if (itens.length < 100) break
  }
  return todos
}

export async function getUser(usuario: string): Promise<GitHubUser | null> {
  return githubGet<GitHubUser>(`/users/${encodeURIComponent(usuario)}`)
}

// Até 300 repositórios (3 páginas). Basta para quase todo mundo.
export async function getRepos(usuario: string): Promise<GitHubRepo[]> {
  return (await githubGetPaginas<GitHubRepo>(`/users/${encodeURIComponent(usuario)}/repos?type=owner`, 3)) ?? []
}

// A API de eventos só guarda os últimos 30 dias e no máximo 300 eventos.
export async function getEvents(usuario: string): Promise<GitHubEvent[]> {
  return (await githubGetPaginas<GitHubEvent>(`/users/${encodeURIComponent(usuario)}/events/public`, 3)) ?? []
}
