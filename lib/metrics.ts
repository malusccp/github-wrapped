import type { Faixa, GitHubEvent, GitHubRepo, GitHubUser, WrappedData } from './types'

// Funções puras: recebem os dados do GitHub e devolvem as métricas.
// Não fazem rede nem banco, então são fáceis de testar.

const FUSO = 'America/Sao_Paulo'
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const FAIXAS: Faixa[] = ['Madrugada', 'Manhã', 'Tarde', 'Noite']

export function faixaDaHora(hora: number): Faixa {
  if (hora < 6) return 'Madrugada'
  if (hora < 12) return 'Manhã'
  if (hora < 18) return 'Tarde'
  return 'Noite'
}

// Dia da semana (0 = domingo) e hora no fuso de Brasília.
function diaEHora(iso: string): { dia: number; hora: number } {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: FUSO,
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso))
  const weekday = partes.find((p) => p.type === 'weekday')!.value
  const hora = Number(partes.find((p) => p.type === 'hour')!.value)
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekday)
  return { dia, hora }
}

export function totalEstrelas(repos: GitHubRepo[]): number {
  return repos.reduce((soma, r) => soma + r.stargazers_count, 0)
}

// Top 5 pela linguagem principal de cada repositório (forks não contam).
export function topLinguagens(repos: GitHubRepo[], limite = 5) {
  const contagem = new Map<string, number>()
  for (const r of repos) {
    if (r.fork || !r.language) continue
    contagem.set(r.language, (contagem.get(r.language) ?? 0) + 1)
  }
  const total = [...contagem.values()].reduce((a, b) => a + b, 0)
  return [...contagem.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limite)
    .map(([nome, repos]) => ({
      nome,
      repos,
      percentual: total ? Math.round((repos / total) * 100) : 0,
    }))
}

// Repositório com mais estrelas (forks não contam).
export function repoDestaque(repos: GitHubRepo[]) {
  const proprios = repos.filter((r) => !r.fork)
  if (proprios.length === 0) return null
  const top = proprios.reduce((a, b) => (b.stargazers_count > a.stargazers_count ? b : a))
  return {
    nome: top.name,
    descricao: top.description,
    estrelas: top.stargazers_count,
    url: top.html_url,
    linguagem: top.language,
  }
}

export function ritmo(eventos: GitHubEvent[]) {
  const porDia = [0, 0, 0, 0, 0, 0, 0]
  const porFaixa: Record<Faixa, number> = { Madrugada: 0, Manhã: 0, Tarde: 0, Noite: 0 }

  for (const e of eventos) {
    const { dia, hora } = diaEHora(e.created_at)
    porDia[dia]++
    porFaixa[faixaDaHora(hora)]++
  }

  const max = Math.max(...porDia)
  const diaMaisAtivo = max > 0 ? DIAS[porDia.indexOf(max)] : null
  const faixaMaisAtiva =
    eventos.length > 0 ? FAIXAS.reduce((a, b) => (porFaixa[b] > porFaixa[a] ? b : a)) : null

  const desde = eventos.length
    ? eventos.reduce((min, e) => (e.created_at < min ? e.created_at : min), eventos[0].created_at)
    : null

  return { totalEventos: eventos.length, porDia, porFaixa, diaMaisAtivo, faixaMaisAtiva, desde }
}

// Junta tudo no objeto que vai para a coluna `data` do banco.
export function calcularWrapped(
  user: GitHubUser,
  repos: GitHubRepo[],
  eventos: GitHubEvent[],
  agora: Date,
): WrappedData {
  return {
    perfil: {
      login: user.login,
      nome: user.name ?? user.login,
      avatarUrl: user.avatar_url,
      url: user.html_url,
      bio: user.bio,
      membroDesde: user.created_at,
    },
    numeros: {
      repositorios: user.public_repos,
      seguidores: user.followers,
      estrelas: totalEstrelas(repos),
    },
    linguagens: topLinguagens(repos),
    destaque: repoDestaque(repos),
    ritmo: ritmo(eventos),
    geradoEm: agora.toISOString(),
  }
}
