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
  location: string | null
}

export type GitHubRepo = {
  name: string
  description: string | null
  html_url: string
  language: string | null
  stargazers_count: number
  fork: boolean
  created_at: string
}

export type GitHubEvent = {
  type: string
  created_at: string
}

// ---- Métricas calculadas e salvas no campo `data` (jsonb) ----

export type Linguagem = { nome: string; repos: number; percentual: number }

export type Faixa = 'Madrugada' | 'Manhã' | 'Tarde' | 'Noite'

export type RepoResumo = {
  nome: string
  descricao: string | null
  url: string
  linguagem: string | null
  criadoEm: string
}

export type ChavePersona = 'commits' | 'pullRequests' | 'issues' | 'estrelas' | 'projetos'

export type WrappedData = {
  novidades: {
    ano: number
    criados: number
    primeiro: RepoResumo | null // primeiro repositório criado no ano
    recentes: RepoResumo[] // até 3, do mais novo para o mais antigo
  }
  persona: {
    chave: ChavePersona | null // null = sem atividade nos últimos 30 dias
    titulo: string
    descricao: string
    porCategoria: Record<ChavePersona, number>
    totalEventos: number
  }
  perfil: {
    login: string
    nome: string
    avatarUrl: string
    url: string
    bio: string | null
    membroDesde: string
    local?: string | null // opcional: Wrappeds antigos não têm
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
  // "Seu outro eu": alguém parecido, achado pela busca do GitHub. De propósito
  // NÃO guarda o login nem a foto: a graça é o mistério (e o banco não
  // espalha os dados de outra pessoa). Opcional: Wrappeds antigos não têm.
  gemeo?: Gemeo | null
  // Os 5 repositórios com mais estrelas (Resumo). Opcional: Wrappeds antigos.
  topRepos?: { nome: string; estrelas: number }[]
  geradoEm: string
}

export type Gemeo = {
  local: string | null // o que a pessoa escreveu no perfil
  entrouEm: string // data de criação da conta
  // Números do perfil dele (opcionais: Wrappeds gerados antes não têm).
  repositorios?: number
  seguidores?: number
  estrelas?: number
  comum: { nome: string; voce: number; gemeo: number } | null // percentuais
  emComum?: string[] // todas as linguagens que os dois usam, da mais forte à mais fraca
  dica: { nome: string; percentual: number } | null // linguagem que você não usa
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
