import Link from 'next/link'
import type { ItemRanking } from '@/lib/types'

// Lista de Wrappeds usada na Home e no Ranking (Server Component).
// O avatar vem de github.com/usuario.png, assim a lista não precisa ler o
// JSON inteiro de cada Wrapped.

const fmt = new Intl.NumberFormat('pt-BR')

export function ListaWrappeds({
  itens,
  metrica,
  numerada = false,
  vazio = 'Nenhum Wrapped ainda.',
}: {
  itens: ItemRanking[]
  metrica?: (item: ItemRanking) => string
  numerada?: boolean
  vazio?: string
}) {
  if (itens.length === 0) return <p className="font-mono text-sm text-creme/50">{vazio}</p>

  // Cada item é um "ingresso": número à esquerda, picote tracejado e o resto.
  return (
    <ol className="flex flex-col gap-2">
      {itens.map((item, i) => (
        <li key={`${item.username}-${item.year}`}>
          <Link
            href={`/${item.username}`}
            className="group flex items-stretch overflow-hidden rounded-xl bg-creme text-tinta transition hover:-rotate-1 hover:bg-limao"
          >
            {numerada && (
              <span className="flex w-14 shrink-0 items-center justify-center border-r-2 border-dashed border-tinta/30 font-titulo text-2xl font-extrabold tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
            )}
            <span className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://github.com/${item.username}.png?size=80`}
              alt=""
              width={36}
              height={36}
              loading="lazy"
              className="h-9 w-9 rounded-lg bg-tinta/10"
            />
            <span className="min-w-0 flex-1 truncate font-bold">@{item.username}</span>
            {metrica && <span className="shrink-0 font-mono text-xs tabular-nums opacity-60">{metrica(item)}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

export function ListaEsqueleto({ linhas = 5 }: { linhas?: number }) {
  return (
    <div role="status" aria-label="Carregando lista" className="flex animate-pulse flex-col gap-2">
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="h-[60px] rounded-xl bg-creme/10" />
      ))}
    </div>
  )
}

export const metricaViews = (i: ItemRanking) =>
  `${fmt.format(i.views)} ${i.views === 1 ? 'visualização' : 'visualizações'}`

export const metricaReacoes = (i: ItemRanking) =>
  `${fmt.format(i.total_reactions)} ${i.total_reactions === 1 ? 'reação' : 'reações'}`
