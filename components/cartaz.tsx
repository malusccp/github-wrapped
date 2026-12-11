// Peças visuais do "cartaz de dev", usadas pelas telas, pela capa e pela Home.
// Tudo é Server Component; as animações são só CSS (classes animate-* do
// globals.css), com o atraso de cada peça vindo de `em(ms)`.

import type { CSSProperties } from 'react'

/** Atraso da animação, para revelar as peças em etapas dentro dos 7 s. */
export function em(ms: number, extra?: CSSProperties): CSSProperties {
  return { animationDelay: `${ms}ms`, ...extra }
}

/**
 * Fundo de uma tela. Preenche o card 9:16 do player; o tamanho do texto usa
 * cqw (% da largura do card), então tudo escala junto com o card.
 * `fundo` e `tinta` são classes de cor (bg-* e text-*).
 */
export function Cartaz({
  fundo,
  tinta,
  children,
  className = '',
}: {
  fundo: string
  tinta: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={`relative flex h-full flex-col overflow-hidden px-[7cqw] pb-[7cqw] pt-[14cqw] ${fundo} ${tinta} ${className}`}
    >
      {children}
    </section>
  )
}

/** Etiqueta de terminal no topo da tela: "> novidades_2026". */
export function Etiqueta({ children, atraso = 0 }: { children: React.ReactNode; atraso?: number }) {
  return (
    <p className="animate-entrar font-mono text-[3.6cqw] uppercase tracking-wider opacity-80" style={em(atraso)}>
      <span className="opacity-60">&gt; </span>
      {children}
    </p>
  )
}

/** Título de cartaz: letras grandes e apertadas. */
export function Titulo({
  children,
  atraso = 0,
  tamanho = 'text-[11cqw]',
  className = '',
}: {
  children: React.ReactNode
  atraso?: number
  tamanho?: string
  className?: string
}) {
  return (
    <h2
      className={`animate-entrar font-titulo font-extrabold leading-[0.92] tracking-[-0.03em] ${tamanho} ${className}`}
      style={em(atraso)}
    >
      {children}
    </h2>
  )
}

/** Adesivo inclinado que "carimba" na tela. */
export function Adesivo({
  children,
  atraso = 0,
  giro = -6,
  className = '',
}: {
  children: React.ReactNode
  atraso?: number
  giro?: number
  className?: string
}) {
  return (
    <span
      className={`animate-carimbo inline-block rounded-[2cqw] border-[0.6cqw] border-current px-[3cqw] py-[1.2cqw] font-mono text-[3.6cqw] font-bold uppercase ${className}`}
      style={em(atraso, { '--giro': `${giro}deg` } as CSSProperties)}
    >
      {children}
    </span>
  )
}

/**
 * Faixa de quadradinhos como no gráfico de contribuições do GitHub.
 * `semente` deixa o desenho diferente para cada tela, mas sempre igual no
 * servidor e no navegador (sem Math.random, que quebraria a hidratação).
 */
export function Quadradinhos({
  colunas = 14,
  linhas = 3,
  semente = 1,
  cor = 'bg-current',
  atraso = 0,
  className = '',
}: {
  colunas?: number
  linhas?: number
  semente?: number
  cor?: string
  atraso?: number
  className?: string
}) {
  const total = colunas * linhas
  return (
    <div
      aria-hidden
      className={`grid gap-[1cqw] ${className}`}
      style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: total }, (_, i) => {
        const v = pseudo(i + semente * 97)
        const opacidade = v < 0.3 ? 0.12 : v < 0.55 ? 0.35 : v < 0.8 ? 0.65 : 1
        return (
          <span
            key={i}
            className={`animate-acender aspect-square rounded-[0.6cqw] ${cor}`}
            style={em(atraso + (i % colunas) * 35 + Math.floor(i / colunas) * 20, { opacity: opacidade })}
          />
        )
      })}
    </div>
  )
}

// Número "aleatório" previsível a partir de um inteiro (0 a 1).
function pseudo(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/** Nota de rodapé pequena (de onde vem o dado). */
export function Nota({ children, atraso = 0 }: { children: React.ReactNode; atraso?: number }) {
  return (
    <p className="animate-entrar mt-auto font-mono text-[3.1cqw] leading-snug opacity-60" style={em(atraso)}>
      {children}
    </p>
  )
}
