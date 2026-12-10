// Ordem das telas da retrospectiva. Usada pelo player (barra de progresso,
// avançar/voltar) e pela página [tela] para validar a URL.
// Sem 'server-only': o player (Client Component) também importa.

export const TELAS = [
  { slug: 'novidades', titulo: 'Novidades do ano' },
  { slug: 'numeros', titulo: 'Números do ano' },
  { slug: 'linguagens', titulo: 'Linguagens' },
  { slug: 'destaque', titulo: 'Repositório destaque' },
  { slug: 'ritmo', titulo: 'Ritmo' },
  { slug: 'persona', titulo: 'Persona dev' },
  { slug: 'resumo', titulo: 'Resumo' },
] as const

// Tempo de cada tela no avanço automático do player.
export const DURACAO_TELA_MS = 7000

export type SlugTela = (typeof TELAS)[number]['slug']

export function indiceDaTela(slug: string): number {
  return TELAS.findIndex((t) => t.slug === slug)
}

export function telaValida(slug: string): slug is SlugTela {
  return indiceDaTela(slug) !== -1
}
