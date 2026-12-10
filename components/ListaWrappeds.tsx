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
  if (itens.length === 0) return <p className="text-sm text-neutral-500">{vazio}</p>

  return (
    <ol className="flex flex-col gap-2">
      {itens.map((item, i) => (
        <li key={`${item.username}-${item.year}`}>
          <Link
            href={`/${item.username}`}
            className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/60 px-4 py-3 transition hover:border-fuchsia-500/60 hover:bg-neutral-900"
          >
            {numerada && <span className="w-6 text-right font-black tabular-nums text-fuchsia-400">{i + 1}</span>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://github.com/${item.username}.png?size=80`}
              alt=""
              width={36}
              height={36}
              loading="lazy"
              className="h-9 w-9 rounded-full bg-neutral-800"
            />
            <span className="min-w-0 flex-1 truncate font-semibold">@{item.username}</span>
            {metrica && <span className="shrink-0 text-sm tabular-nums text-neutral-400">{metrica(item)}</span>}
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
        <div key={i} className="h-[62px] rounded-2xl bg-neutral-900" />
      ))}
    </div>
  )
}

export const metricaViews = (i: ItemRanking) =>
  `${fmt.format(i.views)} ${i.views === 1 ? 'visualização' : 'visualizações'}`

export const metricaReacoes = (i: ItemRanking) =>
  `${fmt.format(i.total_reactions)} ${i.total_reactions === 1 ? 'reação' : 'reações'}`
