import { Suspense } from 'react'
import Link from 'next/link'
import { getReactionCounts } from '@/lib/wrapped'
import type { ChavePersona, WrappedRow } from '@/lib/types'
import { Reacoes } from './Reacoes'

// As 5 telas da retrospectiva. São Server Components: só recebem os dados
// já salvos no banco e devolvem HTML. A única parte interativa é o formulário
// de reações do Resumo (Reacoes, Client Component).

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

const fmtData = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Sao_Paulo',
})

export function TelaNovidades({ wrapped }: { wrapped: WrappedRow }) {
  const { novidades } = wrapped.data
  return (
    <Card cor="from-violet-600 via-fuchsia-600 to-pink-600">
      <Rotulo>Novidades de {novidades.ano}</Rotulo>
      {novidades.criados === 0 ? (
        <h2 className="text-3xl font-black">
          Nenhum repositório novo em {novidades.ano}. Foi o ano de cuidar dos que já existiam.
        </h2>
      ) : (
        <>
          <div>
            <p className="text-7xl font-black tabular-nums">{novidades.criados}</p>
            <p className="text-xl text-white/80">
              {novidades.criados === 1 ? 'repositório novo' : 'repositórios novos'} em {novidades.ano}
            </p>
          </div>
          {novidades.primeiro && (
            <p className="text-lg">
              O primeiro foi <b className="text-yellow-300">{novidades.primeiro.nome}</b>, em{' '}
              {fmtData.format(new Date(novidades.primeiro.criadoEm))}.
            </p>
          )}
          {novidades.recentes.length > 0 && (
            <div>
              <p className="mb-2 text-sm uppercase tracking-widest text-white/60">Mais recentes</p>
              <ul className="flex flex-col gap-2">
                {novidades.recentes.map((r) => (
                  <li key={r.nome}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex justify-between gap-3 rounded-xl bg-white/15 px-4 py-2 hover:bg-white/25"
                    >
                      <span className="truncate font-semibold">{r.nome}</span>
                      <span className="shrink-0 text-white/70">{r.linguagem ?? '—'}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      <p className="text-sm text-white/60">Repositórios próprios criados no ano (forks não contam).</p>
    </Card>
  )
}

const NOMES_CATEGORIA: Record<ChavePersona, string> = {
  commits: 'Pushes',
  pullRequests: 'Pull requests',
  issues: 'Issues',
  estrelas: 'Estrelas e forks',
  projetos: 'Criações',
}

export function TelaPersona({ wrapped }: { wrapped: WrappedRow }) {
  const { persona } = wrapped.data
  const categorias = (Object.keys(persona.porCategoria) as ChavePersona[]).sort(
    (a, b) => persona.porCategoria[b] - persona.porCategoria[a],
  )
  const max = Math.max(1, ...Object.values(persona.porCategoria))
  return (
    <Card cor="from-lime-500 via-emerald-600 to-cyan-700">
      <Rotulo>Sua persona dev</Rotulo>
      <div>
        <p className="text-lg text-white/80">Você é…</p>
        <h2 className="text-5xl font-black leading-tight">{persona.titulo}</h2>
      </div>
      <p className="text-lg text-white/90">{persona.descricao}</p>
      {persona.chave && (
        <ul className="flex flex-col gap-2">
          {categorias.map((c) => (
            <li key={c} className={c === persona.chave ? 'font-bold' : 'text-white/80'}>
              <div className="flex justify-between text-sm">
                <span>{NOMES_CATEGORIA[c]}</span>
                <span className="tabular-nums">{persona.porCategoria[c]}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${(persona.porCategoria[c] / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-white/60">
        Pelo tipo de atividade pública dos últimos 30 dias ({persona.totalEventos} eventos).
      </p>
    </Card>
  )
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
  const { perfil, numeros, linguagens, destaque, ritmo, novidades, persona } = wrapped.data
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
        <Item nome={`Novos em ${novidades.ano}`} valor={fmt.format(novidades.criados)} />
        <Item nome="Destaque" valor={destaque?.nome ?? '—'} />
        <div className="col-span-2">
          <Item nome="Persona" valor={persona.titulo} />
        </div>
      </dl>
      <Suspense fallback={<div className="h-16" />}>
        <ReacoesDoResumo wrapped={wrapped} />
      </Suspense>
      <Link
        href={`/${wrapped.username}/compartilhar`}
        className="self-start rounded-full bg-white px-6 py-2 font-bold text-purple-800 hover:scale-105"
      >
        Compartilhar
      </Link>
    </Card>
  )
}

// Busca a contagem de reações no servidor e entrega para o formulário (cliente).
async function ReacoesDoResumo({ wrapped }: { wrapped: WrappedRow }) {
  const contagem = await getReactionCounts(wrapped.id, wrapped.username)
  return <Reacoes wrappedId={wrapped.id} usuario={wrapped.username} contagem={contagem} />
}

function Item({ nome, valor }: { nome: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-white/60">{nome}</dt>
      <dd className="truncate text-xl font-bold">{valor}</dd>
    </div>
  )
}
