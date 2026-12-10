import Link from 'next/link'
import type { WrappedRow } from '@/lib/types'

// As 5 telas da retrospectiva. São Server Components: só recebem os dados
// já salvos no banco e devolvem HTML. Nenhum JavaScript vai para o navegador.

const fmt = new Intl.NumberFormat('pt-BR')

function Card({ cor, children }: { cor: string; children: React.ReactNode }) {
  return (
    <section
      className={`flex flex-1 flex-col justify-center gap-6 rounded-3xl bg-gradient-to-br p-8 shadow-2xl ${cor}`}
    >
      {children}
    </section>
  )
}

function Rotulo({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/70">{children}</p>
}

export function TelaNumeros({ wrapped }: { wrapped: WrappedRow }) {
  const { numeros } = wrapped.data
  const itens = [
    { valor: numeros.repositorios, nome: 'repositórios públicos' },
    { valor: numeros.seguidores, nome: 'seguidores' },
    { valor: numeros.estrelas, nome: 'estrelas recebidas' },
  ]
  return (
    <Card cor="from-fuchsia-600 to-purple-800">
      <Rotulo>Números do ano</Rotulo>
      {itens.map((i) => (
        <div key={i.nome}>
          <p className="text-6xl font-black tabular-nums">{fmt.format(i.valor)}</p>
          <p className="text-lg text-white/80">{i.nome}</p>
        </div>
      ))}
    </Card>
  )
}

export function TelaLinguagens({ wrapped }: { wrapped: WrappedRow }) {
  const { linguagens } = wrapped.data
  return (
    <Card cor="from-emerald-600 to-teal-800">
      <Rotulo>Linguagens</Rotulo>
      {linguagens.length === 0 ? (
        <p className="text-2xl font-bold">Nenhum repositório com linguagem definida.</p>
      ) : (
        <>
          <h2 className="text-3xl font-black">
            Sua linguagem nº 1 foi <span className="text-yellow-300">{linguagens[0].nome}</span>
          </h2>
          <ol className="flex flex-col gap-3">
            {linguagens.map((l, i) => (
              <li key={l.nome}>
                <div className="flex justify-between text-lg font-semibold">
                  <span>
                    {i + 1}. {l.nome}
                  </span>
                  <span className="tabular-nums text-white/80">{l.percentual}%</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-white" style={{ width: `${l.percentual}%` }} />
                </div>
              </li>
            ))}
          </ol>
          <p className="text-sm text-white/60">Pela linguagem principal de cada repositório (sem forks).</p>
        </>
      )}
    </Card>
  )
}

export function TelaDestaque({ wrapped }: { wrapped: WrappedRow }) {
  const { destaque } = wrapped.data
  return (
    <Card cor="from-amber-500 to-orange-700">
      <Rotulo>Repositório destaque</Rotulo>
      {!destaque ? (
        <p className="text-2xl font-bold">Nenhum repositório próprio ainda.</p>
      ) : (
        <>
          <h2 className="break-words text-4xl font-black">{destaque.nome}</h2>
          {destaque.descricao && <p className="text-lg text-white/90">{destaque.descricao}</p>}
          <p className="text-5xl font-black tabular-nums">
            ★ {fmt.format(destaque.estrelas)}
          </p>
          <a
            href={destaque.url}
            target="_blank"
            rel="noreferrer"
            className="self-start rounded-full bg-white/20 px-5 py-2 font-semibold hover:bg-white/30"
          >
            Ver no GitHub ↗
          </a>
        </>
      )}
    </Card>
  )
}

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function TelaRitmo({ wrapped }: { wrapped: WrappedRow }) {
  const { ritmo } = wrapped.data
  const max = Math.max(1, ...ritmo.porDia)
  return (
    <Card cor="from-sky-600 to-indigo-800">
      <Rotulo>Ritmo</Rotulo>
      {ritmo.totalEventos === 0 ? (
        <p className="text-2xl font-bold">Nenhuma atividade pública nos últimos 30 dias.</p>
      ) : (
        <>
          <h2 className="text-3xl font-black">
            Você codou mais às <span className="text-yellow-300">{ritmo.diaMaisAtivo}s</span>, de{' '}
            <span className="text-yellow-300">{ritmo.faixaMaisAtiva?.toLowerCase()}</span>
          </h2>
          <div className="flex h-32 items-end gap-2">
            {ritmo.porDia.map((n, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t bg-white/80"
                    style={{ height: `${Math.max(2, (n / max) * 100)}%` }}
                    title={`${n} eventos`}
                  />
                </div>
                <span className="text-xs text-white/70">{DIAS_CURTOS[i]}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="text-sm text-white/70">
        A API do GitHub só mostra os últimos 30 dias de atividade pública (até 300 eventos). Aqui foram{' '}
        {ritmo.totalEventos} eventos, no horário de Brasília.
      </p>
    </Card>
  )
}

export function TelaResumo({ wrapped }: { wrapped: WrappedRow }) {
  const { perfil, numeros, linguagens, destaque, ritmo } = wrapped.data
  return (
    <Card cor="from-rose-600 via-fuchsia-700 to-indigo-800">
      <Rotulo>Resumo {wrapped.year}</Rotulo>
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={perfil.avatarUrl} alt="" width={64} height={64} className="h-16 w-16 rounded-full" />
        <div>
          <p className="text-2xl font-black">{perfil.nome}</p>
          <p className="text-white/70">@{perfil.login}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-4">
        <Item nome="Repositórios" valor={fmt.format(numeros.repositorios)} />
        <Item nome="Estrelas" valor={fmt.format(numeros.estrelas)} />
        <Item nome="Top linguagem" valor={linguagens[0]?.nome ?? '—'} />
        <Item nome="Dia favorito" valor={ritmo.diaMaisAtivo ?? '—'} />
        <div className="col-span-2">
          <Item nome="Destaque" valor={destaque?.nome ?? '—'} />
        </div>
      </dl>
      {/* Reações entram aqui na Etapa 4 */}
      <Link
        href={`/${wrapped.username}/compartilhar`}
        className="self-start rounded-full bg-white px-6 py-2 font-bold text-purple-800 hover:scale-105"
      >
        Compartilhar
      </Link>
    </Card>
  )
}

function Item({ nome, valor }: { nome: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-white/60">{nome}</dt>
      <dd className="truncate text-xl font-bold">{valor}</dd>
    </div>
  )
}
