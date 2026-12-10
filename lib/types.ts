// Tipos compartilhados. Este arquivo não tem 'server-only' porque só exporta
// tipos, que somem na compilação: Client Components podem importá-lo.

// ---- Respostas da API do GitHub (só os campos que usamos) ----

export type GitHubUser = {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  public_repos: number
  followers: number
  created_at: string
}

export type GitHubRepo = {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  fork: boolean
}

export type GitHubEvent = {
  type: string
  created_at: string
}

// ---- Métricas calculadas e salvas no campo `data` (jsonb) ----

export type Linguagem = { nome: string; repos: number; percentual: number }

export type Faixa = 'Madrugada' | 'Manhã' | 'Tarde' | 'Noite'

export type WrappedData = {
  perfil: {
    login: string
    nome: string
    avatarUrl: string
    url: string
    bio: string | null
    membroDesde: string
  }
  numeros: {
    repositorios: number
    seguidores: number
    estrelas: number
  }
  linguagens: Linguagem[]
  destaque: {
    nome: string
    descricao: string | null
    estrelas: number
    url: string
    linguagem: string | null
  } | null
  ritmo: {
    totalEventos: number
    porDia: number[] // índice 0 = domingo
    porFaixa: Record<Faixa, number>
    diaMaisAtivo: string | null
    faixaMaisAtiva: Faixa | null
    desde: string | null // data do evento mais antigo considerado
  }
  geradoEm: string
}

// ---- Linhas do banco ----

export type TipoReacao = 'fogo' | 'palmas' | 'uau'

export type WrappedRow = {
  id: string
  username: string
  year: number
  data: WrappedData
  views: number
  created_at: string
  updated_at: string
}

export type ContagemReacoes = Record<TipoReacao, number>

export type ItemRanking = {
  username: string
  year: number
  views: number
  total_reactions: number
}
