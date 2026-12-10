// Ordem das telas da retrospectiva. Usada pelo player (barra de progresso,
// avançar/voltar) e pela página [tela] para validar a URL.
// Sem 'server-only': o player (Client Component) também importa.

export const TELAS = [
  { slug: 'novidades', titulo: 'Novidades do ano' },
  { slug: 'numeros', titulo: 'Números do ano' },
  { slug: 'linguagens', titulo: 'Linguagens' },
  { slug: 'mensagem', titulo: 'Mensagem da linguagem' },
  { slug: 'destaque', titulo: 'Repositório destaque' },
  { slug: 'ritmo', titulo: 'Ritmo' },
  { slug: 'persona', titulo: 'Persona dev' },
  { slug: 'resumo', titulo: 'Resumo' },
] as const

// Tempo de cada tela no avanço automático do player.
export const DURACAO_TELA_MS = 9000

// Eventos de janela entre o player e uma tela com vídeo (a tela não é filha
// direta do player no React, então os dois conversam por eventos):
// - a tela avisa a duração real do vídeo, e a barra passa a durar isso;
// - o player avisa quando pausa ou continua, e o vídeo acompanha.
export const EVENTO_DURACAO = 'wrapped:duracao'
export const EVENTO_PAUSA = 'wrapped:pausa'
// - a tela com vídeo avisa quando terminou (o player só avança aí);
// - o player liga ou desliga o som do vídeo (botão ao lado do pause).
export const EVENTO_FIM = 'wrapped:fim'
export const EVENTO_SOM = 'wrapped:som'

export type SlugTela = (typeof TELAS)[number]['slug']

export function indiceDaTela(slug: string): number {
  return TELAS.findIndex((t) => t.slug === slug)
}

export function telaValida(slug: string): slug is SlugTela {
  return indiceDaTela(slug) !== -1
}
