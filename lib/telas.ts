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
  // As telas do "outro eu" têm mais coisa para ler: ficam mais tempo.
  { slug: 'gemeo', titulo: 'Seu outro eu', duracao: 13000 },
  { slug: 'conexao', titulo: 'A conexão', duracao: 12000 },
  { slug: 'resumo', titulo: 'Resumo' },
] as const

// Tempo de uma tela: o dela, se tiver; senão o padrão.
export function duracaoDaTela(i: number): number {
  const tela = TELAS[i]
  return tela && 'duracao' in tela ? tela.duracao : DURACAO_TELA_MS
}

// Tempo de cada tela no avanço automático do player.
export const DURACAO_TELA_MS = 9000

// Eventos de janela entre o player e uma tela com vídeo (a tela não é filha
// direta do player no React, então os dois conversam por eventos):
// - a tela avisa a duração real do vídeo, e a barra passa a durar isso;
// - o player avisa quando pausa ou continua, e o vídeo acompanha.
export const EVENTO_DURACAO = 'wrapped:duracao'
export const EVENTO_PAUSA = 'wrapped:pausa'
// - a tela com vídeo avisa quando terminou (o player só avança aí);
export const EVENTO_FIM = 'wrapped:fim'
// - uma tela interativa (o quiz) segura o avanço até a pessoa responder.
export const EVENTO_ESPERAR = 'wrapped:esperar'

export type SlugTela = (typeof TELAS)[number]['slug']

export function indiceDaTela(slug: string): number {
  return TELAS.findIndex((t) => t.slug === slug)
}

export function telaValida(slug: string): slug is SlugTela {
  return indiceDaTela(slug) !== -1
}
