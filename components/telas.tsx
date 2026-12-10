import { Suspense } from 'react'
import Link from 'next/link'
import { getReactionCounts } from '@/lib/wrapped'
import type { ChavePersona, Faixa, WrappedRow } from '@/lib/types'
import { Reacoes } from './Reacoes'
import { Contador } from './Contador'
import { Quiz } from './Quiz'
import { Adesivo, Cartaz, Etiqueta, Nota, Quadradinhos, Titulo, em } from './cartaz'

// As telas da retrospectiva, no estilo "cartaz de dev".
// São Server Components: recebem os dados já salvos no banco. As partes que
// se mexem com JavaScript são pequenas ilhas de cliente (Contador, Quiz,
// Reacoes); o resto das animações é CSS, revelado em etapas pelo atraso.
// Cada tela preenche o card 9:16 do player e mede tudo em cqw.

const fmt = new Intl.NumberFormat('pt-BR')

const fmtData = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'America/Sao_Paulo',
})

// ---------------------------------------------------------------- Novidades

// Duas respostas erradas, diferentes da certa e entre si, sempre as mesmas
// para o mesmo número (servidor e navegador precisam concordar).
function opcoesDoQuiz(certa: number) {
  const opcoes = new Set([certa, certa + Math.max(2, Math.round(certa * 0.5) + 1)])
  opcoes.add(Math.max(0, certa - Math.max(1, Math.round(certa * 0.4))))
  let extra = certa + 1
  while (opcoes.size < 3) opcoes.add(extra++)
  return [...opcoes].sort((a, b) => a - b)
}

export function TelaNovidades({ wrapped }: { wrapped: WrappedRow }) {
  const { novidades } = wrapped.data
  return (
    <Cartaz fundo="bg-limao" tinta="text-tinta">
      <Etiqueta>novidades_{novidades.ano}</Etiqueta>

      {novidades.criados === 0 ? (
        <div className="mt-[8cqw] flex flex-col gap-[6cqw]">
          <Titulo atraso={200}>Nenhum repositório novo em {novidades.ano}.</Titulo>
          <Adesivo atraso={1200} giro={-4} className="self-start bg-tinta text-limao">
            ano de cuidar dos antigos
          </Adesivo>
        </div>
      ) : (
        <div className="mt-[6cqw] flex flex-col gap-[6cqw]">
          <Titulo atraso={200} tamanho="text-[9.5cqw]">
            Quantos repositórios você criou em {novidades.ano}?
          </Titulo>
          <div className="animate-entrar" style={em(700)}>
            <Quiz certa={novidades.criados} opcoes={opcoesDoQuiz(novidades.criados)}>
              <p className="font-titulo text-[20cqw] font-extrabold leading-none tracking-tight">
                {novidades.criados}
              </p>
              {novidades.primeiro && (
                <p className="mt-[2cqw] text-[4.4cqw] leading-snug">
                  O primeiro foi <b>{novidades.primeiro.nome}</b>, em{' '}
                  {fmtData.format(new Date(novidades.primeiro.criadoEm))}.
                </p>
              )}
              <div className="mt-[3cqw] flex flex-wrap gap-[2cqw]">
                {novidades.recentes.slice(0, 3).map((r, i) => (
                  <Adesivo key={r.nome} atraso={300 + i * 250} giro={i % 2 ? 4 : -3} className="max-w-full truncate normal-case">
                    {r.nome}
                  </Adesivo>
                ))}
              </div>
            </Quiz>
          </div>
        </div>
      )}

      <Nota atraso={1500}>Repositórios próprios criados no ano. Forks não contam.</Nota>
    </Cartaz>
  )
}

// ----------------------------------------------------------------- Números

function comparacaoRepos(n: number) {
  const horas = (n * 3.5) / 60
  if (horas < 1) return `Se cada um fosse uma música, daria uma playlist de ${Math.round(n * 3.5)} minutos.`
  return `Se cada um fosse uma música, daria uma playlist de ${fmt.format(Math.round(horas))} ${
    Math.round(horas) === 1 ? 'hora' : 'horas'
  }.`
}

function comparacaoSeguidores(n: number) {
  if (n === 0) return 'Ainda dá para ter uma conversa particular por aqui.'
  if (n <= 44) return 'Cabe todo mundo num ônibus. Bora de excursão?'
  return `Daria para lotar ${fmt.format(Math.floor(n / 44))} ônibus de excursão.`
}

function comparacaoEstrelas(n: number) {
  const maracana = 78_000
  if (n >= maracana) return `Isso lota ${fmt.format(Math.floor(n / maracana))} Maracanã${n >= maracana * 2 ? 's' : ''}.`
  if (n >= 780) return `Daria para encher ${Math.floor((n / maracana) * 100)}% do Maracanã.`
  if (n === 0) return 'A primeira estrela está logo ali.'
  return 'Cada uma é alguém que curtiu o seu código.'
}

export function TelaNumeros({ wrapped }: { wrapped: WrappedRow }) {
  const { numeros } = wrapped.data
  const itens = [
    { valor: numeros.repositorios, nome: 'repositórios', frase: comparacaoRepos(numeros.repositorios) },
    { valor: numeros.seguidores, nome: 'seguidores', frase: comparacaoSeguidores(numeros.seguidores) },
    { valor: numeros.estrelas, nome: 'estrelas', frase: comparacaoEstrelas(numeros.estrelas) },
  ]
  return (
    <Cartaz fundo="bg-laranja" tinta="text-marinho">
      <Etiqueta>numeros_do_ano</Etiqueta>
      <div className="mt-[5cqw] flex flex-col gap-[6cqw]">
        {itens.map((item, i) => (
          <div key={item.nome} className="animate-entrar border-t-[0.6cqw] border-current pt-[2cqw]" style={em(300 + i * 1500)}>
            <div className="flex items-baseline justify-between gap-[2cqw]">
              <p className="font-mono text-[15cqw] font-extrabold leading-none tracking-tighter">
                <Contador valor={item.valor} atraso={300 + i * 1500} />
              </p>
              <p className="font-titulo text-[5.5cqw] font-bold">{item.nome}</p>
            </div>
            <p className="mt-[1.5cqw] text-[4cqw] leading-snug">{item.frase}</p>
          </div>
        ))}
      </div>
      <Quadradinhos colunas={12} linhas={3} semente={3} cor="bg-marinho" atraso={4600} className="mt-auto" />
    </Cartaz>
  )
}

// -------------------------------------------------------------- Linguagens

export function TelaLinguagens({ wrapped }: { wrapped: WrappedRow }) {
  const { linguagens } = wrapped.data
  return (
    <Cartaz fundo="bg-eletrico" tinta="text-creme">
      <Etiqueta>linguagens</Etiqueta>
      {linguagens.length === 0 ? (
        <Titulo atraso={200} className="mt-[8cqw]">
          Nenhum repositório com linguagem definida.
        </Titulo>
      ) : (
        <>
          <Titulo atraso={200} tamanho="text-[8cqw]" className="mt-[5cqw]">
            E a linguagem que mais apareceu foi…
          </Titulo>
          <p
            className="animate-carimbo mt-[4cqw] self-start break-all font-titulo text-[17cqw] font-extrabold leading-none tracking-tight text-limao"
            style={em(2600, { '--giro': '-3deg' } as React.CSSProperties)}
          >
            {linguagens[0].nome}
          </p>
          <ol className="mt-[7cqw] flex flex-col gap-[3cqw]">
            {linguagens.map((l, i) => (
              <li key={l.nome} className="animate-entrar" style={em(600 + i * 200)}>
                <div className="flex justify-between font-mono text-[3.8cqw]">
                  <span>
                    {String(i + 1).padStart(2, '0')} {l.nome}
                  </span>
                  <span className="tabular-nums">{l.percentual}%</span>
                </div>
                <div className="mt-[1cqw] h-[2.4cqw] bg-creme/15">
                  <div
                    className={`animate-crescer h-full origin-left ${i === 0 ? 'bg-limao' : 'bg-creme'}`}
                    style={em(700 + i * 200, { width: `${Math.max(2, l.percentual)}%` })}
                  />
                </div>
              </li>
            ))}
          </ol>
          <Nota atraso={3200}>Pela linguagem principal de cada repositório, sem forks.</Nota>
        </>
      )}
    </Cartaz>
  )
}

// ---------------------------------------------------------------- Destaque

// Cor da "capa do disco" a partir do nome da linguagem (sempre a mesma).
function matiz(texto: string) {
  let h = 0
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) % 360
  return h
}

export function TelaDestaque({ wrapped }: { wrapped: WrappedRow }) {
  const { destaque } = wrapped.data
  return (
    <Cartaz fundo="bg-creme" tinta="text-tinta">
      <Etiqueta>repositorio_destaque</Etiqueta>
      {!destaque ? (
        <Titulo atraso={200} className="mt-[8cqw]">
          Nenhum repositório próprio ainda.
        </Titulo>
      ) : (
        <>
          <p className="animate-entrar mt-[3cqw] text-[4.4cqw]" style={em(200)}>
            O hit do ano, com mais estrelas:
          </p>
          {/* "Capa de disco" gerada: cor da linguagem, quadradinhos e o nome. */}
          <div
            className="animate-acender relative mt-[4cqw] aspect-square w-[78cqw] self-center overflow-hidden rounded-[2cqw] p-[5cqw] text-tinta shadow-[2cqw_2cqw_0_0_#121117]"
            style={em(500, { backgroundColor: `hsl(${matiz(destaque.linguagem ?? destaque.nome)} 85% 62%)` })}
          >
            <Quadradinhos colunas={9} linhas={4} semente={matiz(destaque.nome)} cor="bg-tinta" atraso={900} />
            <p className="absolute inset-x-[5cqw] bottom-[5cqw] break-words font-titulo text-[10cqw] font-extrabold leading-[0.95] tracking-tight">
              {destaque.nome}
            </p>
            <span className="absolute right-[5cqw] top-[24cqw] rounded-full bg-tinta px-[2.5cqw] py-[1cqw] font-mono text-[3cqw] text-creme">
              {destaque.linguagem ?? 'sem linguagem'}
            </span>
          </div>
          <div className="animate-entrar mt-[5cqw] flex items-baseline justify-between" style={em(1500)}>
            <p className="font-mono text-[9cqw] font-extrabold leading-none">
              ★ <Contador valor={destaque.estrelas} atraso={1500} />
            </p>
            <a
              href={destaque.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-tinta px-[4cqw] py-[2cqw] font-mono text-[3.4cqw] text-creme hover:bg-vermelho"
            >
              ouvir no GitHub ↗
            </a>
          </div>
          {destaque.descricao && (
            <p className="animate-entrar mt-[3cqw] line-clamp-2 text-[4cqw] leading-snug opacity-80" style={em(2000)}>
              {destaque.descricao}
            </p>
          )}
        </>
      )}
    </Cartaz>
  )
}

// ------------------------------------------------------------------- Ritmo

const DIAS_CURTOS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const FAIXAS: Faixa[] = ['Madrugada', 'Manhã', 'Tarde', 'Noite']

const SELO_DA_FAIXA: Record<Faixa, { emoji: string; nome: string }> = {
  Madrugada: { emoji: '🦉', nome: 'Coruja da madrugada' },
  Manhã: { emoji: '🌅', nome: 'Gente da manhã' },
  Tarde: { emoji: '☕', nome: 'Turno da tarde' },
  Noite: { emoji: '🌙', nome: 'Ser da noite' },
}

// Intensidade como no gráfico de contribuições: 4 tons a partir do máximo.
function tom(n: number, max: number) {
  if (n === 0) return 0.1
  const p = n / max
  return p < 0.25 ? 0.3 : p < 0.5 ? 0.5 : p < 0.75 ? 0.75 : 1
}

export function TelaRitmo({ wrapped }: { wrapped: WrappedRow }) {
  const { ritmo } = wrapped.data
  const maxDia = Math.max(1, ...ritmo.porDia)
  const maxFaixa = Math.max(1, ...Object.values(ritmo.porFaixa))
  const selo = ritmo.faixaMaisAtiva ? SELO_DA_FAIXA[ritmo.faixaMaisAtiva] : null

  return (
    <Cartaz fundo="bg-marinho" tinta="text-creme">
      <Etiqueta>ritmo</Etiqueta>
      {ritmo.totalEventos === 0 || !selo ? (
        <Titulo atraso={200} className="mt-[8cqw]">
          Nenhuma atividade pública nos últimos 30 dias.
        </Titulo>
      ) : (
        <>
          <p className="animate-entrar mt-[4cqw] text-[4.6cqw]" style={em(200)}>
            Pelo seu horário, você é…
          </p>
          <p className="animate-carimbo mt-[2cqw] text-[16cqw] leading-none" style={em(900, { '--giro': '0deg' } as React.CSSProperties)}>
            {selo.emoji}
          </p>
          <Titulo atraso={1100} tamanho="text-[11cqw]" className="text-limao">
            {selo.nome}
          </Titulo>

          <div className="mt-[7cqw] flex flex-col gap-[2cqw]">
            <p className="animate-entrar font-mono text-[3.4cqw] opacity-70" style={em(1800)}>
              dia favorito: <b className="text-limao">{ritmo.diaMaisAtivo?.toLowerCase()}</b>
            </p>
            <div className="grid grid-cols-7 gap-[1.5cqw]">
              {ritmo.porDia.map((n, i) => (
                <div key={i} className="flex flex-col items-center gap-[1cqw]">
                  <span
                    className="animate-acender aspect-square w-full rounded-[1.2cqw] bg-limao"
                    style={em(1900 + i * 80, { opacity: tom(n, maxDia) })}
                    title={`${n} eventos`}
                  />
                  <span className="font-mono text-[3cqw] opacity-60">{DIAS_CURTOS[i]}</span>
                </div>
              ))}
            </div>

            <div className="mt-[3cqw] grid grid-cols-4 gap-[1.5cqw]">
              {FAIXAS.map((f, i) => (
                <div key={f} className="flex flex-col gap-[1cqw]">
                  <span
                    className="animate-acender h-[9cqw] rounded-[1.2cqw] bg-limao"
                    style={em(2600 + i * 100, { opacity: tom(ritmo.porFaixa[f], maxFaixa) })}
                    title={`${ritmo.porFaixa[f]} eventos`}
                  />
                  <span className="text-center font-mono text-[2.8cqw] opacity-60">{f.toLowerCase()}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      <Nota atraso={3000}>
        A API do GitHub só mostra os últimos 30 dias de atividade pública (até 300 eventos). Aqui foram{' '}
        {ritmo.totalEventos}, no horário de Brasília.
      </Nota>
    </Cartaz>
  )
}

// ----------------------------------------------------------------- Persona

const EMOJI_PERSONA: Record<ChavePersona, string> = {
  commits: '🚂',
  pullRequests: '🔀',
  issues: '🐛',
  estrelas: '⭐',
  projetos: '🏭',
}

// Raridade da carta: quanto mais a atividade se concentra em um tipo, mais rara.
function raridade(fatia: number | null) {
  if (fatia === null) return 'comum'
  if (fatia >= 0.7) return 'lendária'
  if (fatia >= 0.45) return 'épica'
  return 'rara'
}

export function TelaPersona({ wrapped }: { wrapped: WrappedRow }) {
  const { persona } = wrapped.data
  const fatia =
    persona.chave && persona.totalEventos > 0 ? persona.porCategoria[persona.chave] / persona.totalEventos : null

  return (
    <Cartaz fundo="bg-chiclete" tinta="text-tinta">
      <Etiqueta>persona_dev</Etiqueta>
      <p className="animate-entrar mt-[3cqw] text-[4.6cqw]" style={em(200)}>
        Sua carta do ano é…
      </p>

      {/* Carta que vira: começa de costas (180°) e gira para a frente. */}
      <div className="mt-[5cqw] self-center [perspective:200cqw]">
        <div
          className="animate-virar relative aspect-[5/7] w-[70cqw] [transform-style:preserve-3d]"
          style={em(1300)}
        >
          {/* Costas */}
          <div className="absolute inset-0 flex items-center justify-center rounded-[4cqw] border-[1cqw] border-tinta bg-marinho [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <Quadradinhos colunas={7} linhas={9} semente={7} cor="bg-chiclete" className="w-[56cqw]" />
          </div>
          {/* Frente */}
          <div className="absolute inset-0 flex flex-col rounded-[4cqw] border-[1cqw] border-tinta bg-creme p-[5cqw] [backface-visibility:hidden]">
            <div className="flex justify-between font-mono text-[3cqw] font-bold uppercase">
              <span>{raridade(fatia)}</span>
              <span>{wrapped.year}</span>
            </div>
            <p className="mt-[4cqw] text-center text-[20cqw] leading-none">
              {persona.chave ? EMOJI_PERSONA[persona.chave] : '💤'}
            </p>
            <p className="mt-[4cqw] text-center font-titulo text-[8cqw] font-extrabold leading-[0.95] tracking-tight">
              {persona.titulo}
            </p>
            <p className="mt-auto text-center text-[3.4cqw] leading-snug">{persona.descricao}</p>
          </div>
        </div>
      </div>

      {fatia !== null && persona.chave && (
        <Adesivo atraso={2500} giro={5} className="mt-[5cqw] self-center bg-tinta text-chiclete">
          {Math.round(fatia * 100)}% da sua atividade
        </Adesivo>
      )}
      <Nota atraso={2800}>Pelo tipo de atividade pública dos últimos 30 dias ({persona.totalEventos} eventos).</Nota>
    </Cartaz>
  )
}

// ------------------------------------------------------------------ Resumo

export function TelaResumo({ wrapped }: { wrapped: WrappedRow }) {
  const { perfil, numeros, linguagens, destaque, ritmo, novidades, persona } = wrapped.data
  const itens = [
    { nome: 'repos', valor: fmt.format(numeros.repositorios) },
    { nome: 'estrelas', valor: fmt.format(numeros.estrelas) },
    { nome: 'top linguagem', valor: linguagens[0]?.nome ?? '—' },
    { nome: 'dia favorito', valor: ritmo.diaMaisAtivo ?? '—' },
    { nome: `novos em ${novidades.ano}`, valor: fmt.format(novidades.criados) },
    { nome: 'destaque', valor: destaque?.nome ?? '—' },
  ]
  return (
    <Cartaz fundo="bg-tinta" tinta="text-creme">
      <div className="flex items-center gap-[4cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={perfil.avatarUrl}
          alt=""
          width={80}
          height={80}
          className="animate-carimbo h-[18cqw] w-[18cqw] rounded-[3cqw] border-[0.8cqw] border-limao"
          style={em(0, { '--giro': '-6deg' } as React.CSSProperties)}
        />
        <div className="min-w-0">
          <p className="animate-entrar font-mono text-[3.4cqw] text-limao" style={em(150)}>
            wrapped_{wrapped.year}
          </p>
          <Titulo atraso={250} tamanho="text-[8.5cqw]" className="truncate">
            {perfil.nome}
          </Titulo>
          <p className="font-mono text-[3.4cqw] opacity-60">@{perfil.login}</p>
        </div>
      </div>

      <dl className="mt-[6cqw] grid grid-cols-2 gap-x-[4cqw] gap-y-[3.5cqw]">
        {itens.map((item, i) => (
          <div key={item.nome} className="animate-entrar min-w-0 border-t-[0.4cqw] border-creme/25 pt-[1.5cqw]" style={em(400 + i * 100)}>
            <dt className="font-mono text-[2.8cqw] uppercase opacity-60">{item.nome}</dt>
            <dd className="truncate font-titulo text-[6cqw] font-bold leading-tight">{item.valor}</dd>
          </div>
        ))}
      </dl>

      <Adesivo atraso={1300} giro={-3} className="mt-[5cqw] self-start bg-limao text-tinta">
        {persona.titulo}
      </Adesivo>

      <div className="mt-auto flex flex-col gap-[3cqw]">
        <Suspense fallback={<div className="h-[16cqw]" />}>
          <ReacoesDoResumo wrapped={wrapped} />
        </Suspense>
        <Link
          href={`/${wrapped.username}/compartilhar`}
          className="rounded-full bg-creme py-[3cqw] text-center font-titulo text-[5cqw] font-extrabold text-tinta transition hover:bg-limao"
        >
          Compartilhar
        </Link>
      </div>
    </Cartaz>
  )
}

// Busca a contagem de reações no servidor e entrega para o formulário (cliente).
async function ReacoesDoResumo({ wrapped }: { wrapped: WrappedRow }) {
  const contagem = await getReactionCounts(wrapped.id, wrapped.username)
  return <Reacoes wrappedId={wrapped.id} usuario={wrapped.username} contagem={contagem} />
}
