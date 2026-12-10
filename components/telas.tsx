import { Suspense } from 'react'
import Link from 'next/link'
import { getReactionCounts } from '@/lib/wrapped'
import type { ChavePersona, Faixa, WrappedRow } from '@/lib/types'
import { Reacoes } from './Reacoes'
import { Contador } from './Contador'
import { Quiz } from './Quiz'
import { Globo, IconeOutroEu } from './Globo'
import { VideoMensagem } from './VideoMensagem'
import { escolherMensagem } from '@/lib/mensagens'
import { anoEm } from '@/lib/metrics'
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
              <p className="font-titulo text-[20cqw] font-extrabold leading-none tracking-tight">{novidades.criados}</p>
              {novidades.primeiro && (
                <p className="mt-[2cqw] text-[4.4cqw] leading-snug">
                  O primeiro foi <b>{novidades.primeiro.nome}</b>, em{' '}
                  {fmtData.format(new Date(novidades.primeiro.criadoEm))}.
                </p>
              )}
              <div className="mt-[3cqw] flex flex-wrap gap-[2cqw]">
                {novidades.recentes.slice(0, 3).map((r, i) => (
                  <Adesivo
                    key={r.nome}
                    atraso={300 + i * 250}
                    giro={i % 2 ? 4 : -3}
                    className="max-w-full truncate normal-case"
                  >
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
    {
      valor: numeros.repositorios,
      nome: 'repositórios',
      frase: comparacaoRepos(numeros.repositorios),
    },
    {
      valor: numeros.seguidores,
      nome: 'seguidores',
      frase: comparacaoSeguidores(numeros.seguidores),
    },
    {
      valor: numeros.estrelas,
      nome: 'estrelas',
      frase: comparacaoEstrelas(numeros.estrelas),
    },
  ]
  return (
    <Cartaz fundo="bg-laranja" tinta="text-marinho">
      <Etiqueta>numeros_do_ano</Etiqueta>
      <div className="mt-[5cqw] flex flex-col gap-[6cqw]">
        {itens.map((item, i) => (
          <div
            key={item.nome}
            className="animate-entrar border-t-[0.6cqw] border-current pt-[2cqw]"
            style={em(300 + i * 1500)}
          >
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
                    style={em(700 + i * 200, {
                      width: `${Math.max(2, l.percentual)}%`,
                    })}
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

// ---------------------------------------------------------------- Mensagem

const ORDINAL = ['1ª', '2ª', '3ª', '4ª', '5ª']

// A linguagem "manda uma mensagem" (como os artistas no Spotify). Regra: a 1ª
// do top 5 que tem vídeo; se nenhuma tem, a 1ª que tem pelo menos o texto,
// que aparece como uma conversa.
export function TelaMensagem({ wrapped }: { wrapped: WrappedRow }) {
  const msg = escolherMensagem(wrapped.data.linguagens)

  if (!msg) {
    return (
      <Cartaz fundo="bg-eletrico" tinta="text-creme">
        <Etiqueta>mensagem_especial</Etiqueta>
        <Titulo atraso={200} className="mt-[8cqw]">
          Nenhuma linguagem mandou recado este ano.
        </Titulo>
        <Adesivo atraso={1200} giro={-4} className="mt-[6cqw] self-start bg-limao text-tinta">
          ano que vem tem mais
        </Adesivo>
      </Cartaz>
    )
  }

  const subtitulo = msg.posicao === 0 ? 'sua linguagem nº 1' : `sua ${ORDINAL[msg.posicao]} linguagem do ano`

  if (msg.video) {
    return (
      <VideoMensagem
        src={`/videos/${msg.video}.mp4`}
        linguagem={msg.linguagem}
        percentual={msg.percentual}
        posicao={subtitulo}
      />
    )
  }

  // Sem vídeo: a mensagem chega como numa conversa.
  return (
    <Cartaz fundo="bg-eletrico" tinta="text-creme">
      <Etiqueta>{subtitulo.replaceAll(' ', '_')}</Etiqueta>
      <Titulo atraso={150} tamanho="text-[8.5cqw]" className="mt-[4cqw]">
        {msg.linguagem} mandou uma mensagem 💌
      </Titulo>
      <div className="mt-[8cqw] flex flex-col gap-[3cqw]">
        <p className="animate-entrar font-mono text-[3.2cqw] opacity-70" style={em(700)}>
          {msg.linguagem} está digitando…
        </p>
        <p
          className="animate-entrar max-w-[85%] rounded-[5cqw] rounded-bl-[1cqw] bg-creme px-[5cqw] py-[4cqw] text-[4.6cqw] leading-snug text-tinta"
          style={em(1700)}
        >
          {msg.texto}
        </p>
        <p className="animate-entrar self-end font-mono text-[3cqw] opacity-70" style={em(2600)}>
          visto ✓✓
        </p>
      </div>
      <Nota atraso={2800}>
        {msg.linguagem} foi {msg.percentual}% dos seus repositórios.
      </Nota>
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
            style={em(500, {
              backgroundColor: `hsl(${matiz(destaque.linguagem ?? destaque.nome)} 85% 62%)`,
            })}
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

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const FAIXAS: { faixa: Faixa; horas: string }[] = [
  { faixa: 'Madrugada', horas: '0h–6h' },
  { faixa: 'Manhã', horas: '6h–12h' },
  { faixa: 'Tarde', horas: '12h–18h' },
  { faixa: 'Noite', horas: '18h–24h' },
]

const SELO_DA_FAIXA: Record<Faixa, { emoji: string; nome: string }> = {
  Madrugada: { emoji: '🦉', nome: 'Coruja da madrugada' },
  Manhã: { emoji: '🌅', nome: 'Gente da manhã' },
  Tarde: { emoji: '☕', nome: 'Turno da tarde' },
  Noite: { emoji: '🌙', nome: 'Ser da noite' },
}

export function TelaRitmo({ wrapped }: { wrapped: WrappedRow }) {
  const { ritmo } = wrapped.data
  const maxDia = Math.max(1, ...ritmo.porDia)
  const diaFavorito = ritmo.porDia.indexOf(Math.max(...ritmo.porDia))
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
          <p className="animate-entrar mt-[3cqw] text-[4.4cqw]" style={em(200)}>
            Pelo seu horário, você é…
          </p>
          <div className="mt-[1cqw] flex items-center gap-[3cqw]">
            <span
              className="animate-carimbo text-[13cqw] leading-none"
              style={em(700, { '--giro': '0deg' } as React.CSSProperties)}
            >
              {selo.emoji}
            </span>
            <Titulo atraso={900} tamanho="text-[9.5cqw]" className="text-limao">
              {selo.nome}
            </Titulo>
          </div>

          {/* Semana: uma barra por dia, com o número em cima. O dia favorito
              fica em destaque; os outros, apagados. */}
          <p className="animate-entrar mt-[7cqw] text-[4.6cqw]" style={em(1400)}>
            <b className="text-limao">{ritmo.diaMaisAtivo}</b> foi o seu dia.
          </p>
          <div className="mt-[2cqw] flex min-h-[20cqw] flex-1 items-end gap-[2cqw] border-b-[0.4cqw] border-creme/30">
            {ritmo.porDia.map((n, i) => {
              const favorito = i === diaFavorito
              return (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-[1cqw]">
                  <span
                    className={`animate-entrar font-mono text-[3.2cqw] tabular-nums ${favorito ? 'font-bold text-limao' : 'opacity-60'}`}
                    style={em(1700 + i * 90)}
                  >
                    {n}
                  </span>
                  <span
                    className={`animate-subir w-full origin-bottom rounded-t-[1.2cqw] ${favorito ? 'bg-limao' : 'bg-creme/30'}`}
                    style={em(1500 + i * 90, {
                      height: `${Math.max(3, (n / maxDia) * 100)}%`,
                    })}
                  />
                </div>
              )
            })}
          </div>
          <div className="mt-[1.5cqw] flex gap-[2cqw]">
            {DIAS.map((d, i) => (
              <span
                key={d}
                className={`flex-1 text-center font-mono text-[3cqw] ${i === diaFavorito ? 'font-bold text-limao' : 'opacity-60'}`}
              >
                {d}
              </span>
            ))}
          </div>

          {/* Dia: as 4 faixas de horário, com a porcentagem de cada uma. */}
          <p className="animate-entrar mt-[7cqw] text-[4.6cqw]" style={em(2500)}>
            E foi de <b className="text-limao">{ritmo.faixaMaisAtiva?.toLowerCase()}</b> que você mais apareceu.
          </p>
          <ul className="mb-[4cqw] mt-[2cqw] flex flex-col gap-[1.6cqw]">
            {FAIXAS.map(({ faixa, horas }, i) => {
              const pct = Math.round((ritmo.porFaixa[faixa] / ritmo.totalEventos) * 100)
              const top = faixa === ritmo.faixaMaisAtiva
              return (
                <li key={faixa} className="animate-entrar flex items-center gap-[2.5cqw]" style={em(2600 + i * 120)}>
                  <span className={`w-[30cqw] text-[3.8cqw] ${top ? 'font-bold text-limao' : ''}`}>
                    {faixa.toLowerCase()} <span className="font-mono text-[2.6cqw] opacity-60">{horas}</span>
                  </span>
                  <span className="h-[3cqw] flex-1 rounded-full bg-creme/15">
                    <span
                      className={`animate-crescer block h-full origin-left rounded-full ${top ? 'bg-limao' : 'bg-creme/60'}`}
                      style={em(2700 + i * 120, {
                        width: `${Math.max(2, pct)}%`,
                      })}
                    />
                  </span>
                  <span
                    className={`w-[9cqw] text-right font-mono text-[3.2cqw] tabular-nums ${top ? 'font-bold text-limao' : ''}`}
                  >
                    {pct}%
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      )}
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

// Os "atributos" da carta, como num jogo de cartas.
const ATRIBUTOS: { chave: ChavePersona; nome: string }[] = [
  { chave: 'commits', nome: 'pushes' },
  { chave: 'pullRequests', nome: 'pull requests' },
  { chave: 'issues', nome: 'issues' },
  { chave: 'estrelas', nome: 'estrelas/forks' },
  { chave: 'projetos', nome: 'criações' },
]

// Raridade da carta: quanto mais a atividade se concentra em um tipo, mais rara.
function raridade(fatia: number | null) {
  if (fatia === null) return { nome: 'comum', estrelas: 1 }
  if (fatia >= 0.7) return { nome: 'lendária', estrelas: 4 }
  if (fatia >= 0.45) return { nome: 'épica', estrelas: 3 }
  return { nome: 'rara', estrelas: 2 }
}

export function TelaPersona({ wrapped }: { wrapped: WrappedRow }) {
  const { persona } = wrapped.data
  const fatia =
    persona.chave && persona.totalEventos > 0 ? persona.porCategoria[persona.chave] / persona.totalEventos : null
  const rar = raridade(fatia)
  const maxAtributo = Math.max(1, ...Object.values(persona.porCategoria))

  return (
    <Cartaz fundo="bg-chiclete" tinta="text-tinta">
      <Etiqueta>persona_dev</Etiqueta>
      <p className="animate-entrar mt-[3cqw] text-[4.6cqw]" style={em(150)}>
        Abrindo o seu pacote do ano…
      </p>

      {/* Linha do tempo (só CSS): o pacote balança (0,3 s), a tira de cima
          rasga (1,1 s), o pacote desce e some (1,5 s) e a carta, que estava
          de costas atrás dele, vira para a frente (2,2 s). */}
      <div className="relative mt-[5cqw] self-center">
        <div className="[perspective:200cqw]">
          <div className="animate-virar relative aspect-[5/7] w-[74cqw] [transform-style:preserve-3d]" style={em(2200)}>
            {/* Costas */}
            <div className="absolute inset-0 flex items-center justify-center rounded-[4cqw] border-[1cqw] border-tinta bg-marinho [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <Quadradinhos colunas={7} linhas={9} semente={7} cor="bg-chiclete" className="w-[60cqw]" />
            </div>
            {/* Frente */}
            <div className="absolute inset-0 flex flex-col gap-[2.5cqw] rounded-[4cqw] border-[1cqw] border-tinta bg-creme p-[4cqw] [backface-visibility:hidden]">
              <div className="flex items-center justify-between font-mono text-[2.8cqw] font-bold uppercase">
                <span className="rounded-full bg-tinta px-[2cqw] py-[0.5cqw] text-chiclete">{rar.nome}</span>
                <span aria-label={`${rar.estrelas} de 4 estrelas`}>
                  {'★'.repeat(rar.estrelas)}
                  {'☆'.repeat(4 - rar.estrelas)}
                </span>
              </div>
              <div className="flex h-[24cqw] items-center justify-center rounded-[2.5cqw] bg-chiclete/40 text-[16cqw] leading-none">
                {persona.chave ? EMOJI_PERSONA[persona.chave] : '💤'}
              </div>
              <p className="text-center font-titulo text-[7cqw] font-extrabold leading-[0.95] tracking-tight">
                {persona.titulo}
              </p>
              <p className="text-center text-[2.9cqw] leading-snug opacity-80">{persona.descricao}</p>
              <ul className="mt-auto flex flex-col gap-[1.2cqw] border-t-[0.4cqw] border-tinta/20 pt-[2cqw]">
                {ATRIBUTOS.map((a) => (
                  <li key={a.chave} className="flex items-center gap-[2cqw] font-mono text-[2.6cqw]">
                    <span className={`w-[22cqw] ${a.chave === persona.chave ? 'font-bold' : 'opacity-70'}`}>
                      {a.nome}
                    </span>
                    <span className="h-[1.6cqw] flex-1 rounded-full bg-tinta/10">
                      <span
                        className={`block h-full rounded-full ${a.chave === persona.chave ? 'bg-vermelho' : 'bg-tinta/60'}`}
                        style={{
                          width: `${(persona.porCategoria[a.chave] / maxAtributo) * 100}%`,
                        }}
                      />
                    </span>
                    <span className="w-[7cqw] text-right tabular-nums">{persona.porCategoria[a.chave]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Pacote por cima da carta. */}
        <div
          aria-hidden
          className="animate-sair-pacote pointer-events-none absolute -inset-x-[3cqw] -inset-y-[3cqw]"
          style={em(1500)}
        >
          <div className="animate-balancar relative h-full w-full" style={em(300)}>
            <div className="absolute inset-0 overflow-hidden rounded-[3cqw] border-[1cqw] border-tinta bg-[conic-gradient(from_200deg,#ff8fd3,#c8f53b,#2b2bff,#ff5b1f,#ff8fd3)]">
              <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_6cqw,rgba(255,255,255,0.25)_6cqw_7cqw)]" />
              <div className="absolute inset-x-[6cqw] top-1/2 -translate-y-1/2 rotate-[-4deg] rounded-[2cqw] border-[0.8cqw] border-tinta bg-creme p-[4cqw] text-center">
                <p className="font-mono text-[3cqw] font-bold uppercase">pacote dev</p>
                <p className="font-titulo text-[11cqw] font-extrabold leading-none">{wrapped.year}</p>
                <p className="font-mono text-[2.6cqw]">1 carta · persona</p>
              </div>
            </div>
            {/* Tira de cima, que rasga. */}
            <div
              className="animate-rasgar absolute inset-x-0 top-0 h-[12cqw] rounded-t-[3cqw] border-[1cqw] border-b-[0.5cqw] border-dashed border-tinta bg-creme"
              style={em(1100)}
            >
              <p className="pt-[2cqw] text-center font-mono text-[2.8cqw] font-bold">✂ abra aqui</p>
            </div>
          </div>
        </div>
      </div>

      {fatia !== null && persona.chave && (
        <Adesivo atraso={3000} giro={5} className="mt-[4cqw] self-center bg-tinta text-chiclete">
          {Math.round(fatia * 100)}% da sua atividade
        </Adesivo>
      )}
    </Cartaz>
  )
}

// ------------------------------------------------------------ Seu outro eu

// Quem é o outro eu nunca aparece (nem nome, nem foto): só pistas.

function SemGemeo({ fundo }: { fundo: string }) {
  return (
    <Cartaz fundo={fundo} tinta="text-creme">
      <Etiqueta>seu_outro_eu</Etiqueta>
      <Titulo atraso={200} className="mt-[8cqw]">
        Seu outro eu ainda está escondido.
      </Titulo>
      <p className="animate-entrar mt-[6cqw] text-[4.4cqw] leading-snug opacity-80" style={em(900)}>
        Use “atualizar dados” na capa para procurar alguém que programa igualzinho a você.
      </p>
    </Cartaz>
  )
}

const mesAno = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })

const compacto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export function TelaGemeo({ wrapped }: { wrapped: WrappedRow }) {
  const { gemeo, perfil } = wrapped.data
  if (!gemeo) return <SemGemeo fundo="bg-marinho" />

  const anoDele = anoEm(gemeo.entrouEm)
  const diferenca = anoDele - anoEm(perfil.membroDesde)
  const sobreAno =
    diferenca === 0
      ? 'o mesmo ano que você'
      : `${Math.abs(diferenca)} ${Math.abs(diferenca) === 1 ? 'ano' : 'anos'} ${diferenca > 0 ? 'depois' : 'antes'} de você`

  // Quatro pistas, como na ficha do Spotify. Só números: nada que entregue quem é.
  const fichas = [
    { nome: 'Entrou no GitHub', valor: mesAno(gemeo.entrouEm), nota: sobreAno },
    { nome: 'Repositórios', valor: gemeo.repositorios != null ? fmt.format(gemeo.repositorios) : '—' },
    { nome: 'Estrelas recebidas', valor: gemeo.estrelas != null ? compacto.format(gemeo.estrelas) : '—' },
    { nome: 'Seguidores', valor: gemeo.seguidores != null ? compacto.format(gemeo.seguidores) : '—' },
  ]

  return (
    <section className="relative h-full overflow-hidden bg-marinho text-creme">
      {/* Brilho de fundo, no lugar do degradê borrado da referência. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,143,211,0.25),transparent_45%),radial-gradient(circle_at_50%_100%,rgba(200,245,59,0.22),transparent_55%)]" />

      <div className="relative flex h-full flex-col items-center px-[7cqw] pt-[14cqw] text-center">
        <IconeOutroEu
          className="animate-carimbo w-[26cqw]"
          style={em(2800, { '--giro': '-8deg' } as React.CSSProperties)}
        />
        <p className="animate-entrar mt-[4cqw] font-titulo text-[7cqw] font-extrabold text-limao" style={em(3000)}>
          Seu outro eu
        </p>
        <p className="animate-entrar mt-[3cqw] text-[4cqw] opacity-80" style={em(3300)}>
          {gemeo.local ? 'Está perto de:' : 'Está em algum lugar do mundo.'}
        </p>
        {gemeo.local && (
          <p
            className="animate-entrar mt-[1cqw] font-titulo text-[9cqw] font-extrabold leading-[1] tracking-tight text-limao [overflow-wrap:anywhere]"
            style={em(3500)}
          >
            {gemeo.local}
          </p>
        )}

        <dl className="mt-[6cqw] grid w-full grid-cols-2 gap-x-[4cqw] gap-y-[4cqw]">
          {fichas.map((f, i) => (
            <div key={f.nome} className="animate-entrar" style={em(4300 + i * 250)}>
              <dt className="text-[3.4cqw] opacity-75">{f.nome}</dt>
              <dd className="font-titulo text-[6.4cqw] font-extrabold leading-tight text-limao">{f.valor}</dd>
              {f.nota && <dd className="text-[2.9cqw] opacity-70">{f.nota}</dd>}
            </div>
          ))}
        </dl>
      </div>

      {/* Globo saindo pela borda de baixo, girando, com o pino. */}
      <div className="absolute -bottom-[80cqw] left-1/2 -translate-x-1/2">
        <Globo className="animate-entrar w-[112cqw]" />
        <span
          className="animate-carimbo absolute left-1/2 top-[16%] -ml-[2.2cqw] h-[4.4cqw] w-[4.4cqw]"
          style={em(4000, { '--giro': '0deg' } as React.CSSProperties)}
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-chiclete" />
          <span className="absolute inset-0 rounded-full border-[0.6cqw] border-creme bg-chiclete" />
        </span>
      </div>

      {/* Intro por cima de tudo; some depois de 2,6 s. */}
      <div
        className="animate-sumir absolute inset-0 flex items-center bg-marinho px-[8cqw] text-creme"
        style={{ animationDelay: '2600ms' }}
      >
        <Titulo atraso={200}>Em algum lugar, alguém programa igualzinho a você…</Titulo>
      </div>
    </section>
  )
}

// Cores oficiais das linguagens no GitHub (as mais comuns). As outras ganham
// uma cor calculada pelo nome.
const COR_LINGUAGEM: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C#': '#178600',
  'C++': '#f34b7d',
  C: '#555555',
  Go: '#00ADD8',
  Rust: '#dea584',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  Vue: '#41b883',
  Dart: '#00B4AB',
  'Jupyter Notebook': '#DA5B0B',
}

const SIGLA: Record<string, string> = {
  JavaScript: 'JS',
  TypeScript: 'TS',
  Python: 'Py',
  'C#': 'C#',
  'C++': 'C++',
  Kotlin: 'Kt',
  'Jupyter Notebook': 'Nb',
}

// "Capa de disco" de uma linguagem: quadrado na cor dela, com a sigla grande.
function CapaLinguagem({
  nome,
  className = '',
  style,
}: {
  nome: string
  className?: string
  style?: React.CSSProperties
}) {
  const cor = COR_LINGUAGEM[nome] ?? `hsl(${matiz(nome)} 70% 50%)`
  const sigla = SIGLA[nome] ?? nome.slice(0, 2)
  return (
    <div
      className={`relative flex aspect-square flex-col justify-between overflow-hidden rounded-[2cqw] p-[3cqw] text-tinta shadow-[0_0_8cqw_rgba(0,0,0,0.5)] ${className}`}
      style={{ background: cor, ...style }}
    >
      <Quadradinhos
        colunas={6}
        linhas={6}
        semente={matiz(nome)}
        cor="bg-white"
        className="absolute inset-0 w-full opacity-15"
      />
      <span className="relative font-titulo text-[13cqw] font-extrabold leading-none tracking-tight mix-blend-hard-light">
        {sigla}
      </span>
      <span className="relative truncate font-mono text-[2.8cqw] font-bold uppercase">{nome}</span>
    </div>
  )
}

export function TelaConexao({ wrapped }: { wrapped: WrappedRow }) {
  const { gemeo, perfil } = wrapped.data
  if (!gemeo) return <SemGemeo fundo="bg-tinta" />
  const { dica } = gemeo
  const emComum = gemeo.emComum ?? (gemeo.comum ? [gemeo.comum.nome] : [])

  // As duas "capas" do meio: as 2 linguagens em comum mais fortes. Se só há
  // uma, a segunda é a dica do outro eu.
  const primeira = emComum[0] ?? null
  const segunda = emComum[1] ?? dica?.nome ?? null
  const segundaEhDica = !emComum[1] && !!dica

  return (
    <section className="relative h-full overflow-hidden bg-tinta text-creme">
      {/* Brilhos coloridos no fundo. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_30%,rgba(43,43,255,0.45),transparent_40%),radial-gradient(circle_at_85%_60%,rgba(255,91,31,0.35),transparent_40%),radial-gradient(circle_at_40%_95%,rgba(200,245,59,0.25),transparent_45%)]" />

      <div className="relative flex h-full flex-col px-[7cqw] pt-[14cqw] pb-[7cqw]">
        <Titulo atraso={100} tamanho="text-[9cqw]" className="text-center text-limao">
          Como vocês se conectaram
        </Titulo>

        {/* Você → linguagem → linguagem → outro eu, ligados por uma linha. */}
        <div className="relative mt-[4cqw] flex-1">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="fio-conexao" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c8f53b" />
                <stop offset="0.5" stopColor="#ff5b1f" />
                <stop offset="1" stopColor="#ff8fd3" />
              </linearGradient>
            </defs>
            <path
              d="M24 17 Q 50 4 74 20 Q 96 40 50 48 Q 6 56 26 76 Q 48 98 76 82"
              fill="none"
              stroke="url(#fio-conexao)"
              strokeWidth="1.3"
              strokeLinecap="round"
              pathLength={1}
              className="animate-desenhar [stroke-dasharray:1] drop-shadow-[0_0_6px_rgba(255,143,211,0.9)]"
              style={{ animationDelay: '500ms' }}
            />
          </svg>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={perfil.avatarUrl}
            alt=""
            width={120}
            height={120}
            className="animate-carimbo absolute left-[24%] top-[17%] w-[27cqw] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1cqw] border-limao object-cover shadow-[0_0_8cqw_rgba(200,245,59,0.5)]"
            style={em(300, { '--giro': '0deg' } as React.CSSProperties)}
          />
          {primeira && (
            <div className="absolute left-[74%] top-[20%] w-[30cqw] -translate-x-1/2 -translate-y-1/2">
              <CapaLinguagem
                nome={primeira}
                className="animate-carimbo"
                style={em(1000, { '--giro': '6deg' } as React.CSSProperties)}
              />
            </div>
          )}
          {segunda && (
            <div className="absolute left-[26%] top-[76%] w-[30cqw] -translate-x-1/2 -translate-y-1/2">
              <CapaLinguagem
                nome={segunda}
                className="animate-carimbo"
                style={em(1700, { '--giro': '-5deg' } as React.CSSProperties)}
              />
            </div>
          )}
          <div className="absolute left-[76%] top-[82%] -translate-x-1/2 -translate-y-1/2">
            <div
              className="animate-carimbo rounded-full bg-tinta shadow-[0_0_8cqw_rgba(255,143,211,0.5)]"
              style={em(2300, { '--giro': '0deg' } as React.CSSProperties)}
            >
              <IconeOutroEu className="w-[27cqw]" />
            </div>
          </div>
        </div>

        <p className="animate-entrar mt-[4cqw] text-center text-[4.4cqw] leading-snug" style={em(2900)}>
          {primeira && segunda && !segundaEhDica ? (
            <>
              Vocês vão de <b className="text-limao">{primeira}</b> a <b className="text-limao">{segunda}</b> no mesmo
              ritmo.
            </>
          ) : primeira ? (
            <>
              Vocês dois vivem de <b className="text-limao">{primeira}</b>
              {segundaEhDica && (
                <>
                  , e seu outro eu ainda manda bem em <b className="text-chiclete">{segunda}</b>
                </>
              )}
              .
            </>
          ) : (
            <>Vocês programam no mesmo ritmo.</>
          )}{' '}
          {emComum.length > 1 && (
            <>
              E vocês têm <b className="text-limao">{emComum.length}</b> linguagens em comum.{' '}
            </>
          )}
          <i className="text-chiclete">Arrepiei.</i>
        </p>

        {/* A dica, quando não virou uma das capas. */}
        {dica && !segundaEhDica && (
          <p className="animate-entrar mt-[3cqw] text-center font-mono text-[3.2cqw] opacity-80" style={em(3600)}>
            dica do seu outro eu: experimente <b className="text-chiclete">{dica.nome}</b>
          </p>
        )}
      </div>
    </section>
  )
}

// ------------------------------------------------------------------ Resumo

export function TelaResumo({ wrapped }: { wrapped: WrappedRow }) {
  const { perfil, numeros, linguagens, persona, destaque, topRepos } = wrapped.data
  // Wrappeds antigos não têm topRepos: usa o destaque, se houver.
  const repos = topRepos ?? (destaque ? [{ nome: destaque.nome, estrelas: destaque.estrelas }] : [])

  return (
    <section className="relative flex h-full flex-col overflow-hidden bg-tinta text-creme">
      {/* Capa: a foto da pessoa sobre um fundo colorido que se mexe devagar. */}
      <div className="relative flex h-[50%] shrink-0 items-end justify-center overflow-hidden pb-[5cqw]">
        <div className="animate-girar-lento absolute -inset-[40%] bg-[conic-gradient(from_0deg,#ff5b1f,#ff8fd3,#2b2bff,#16124a,#c8f53b,#ff5b1f)] opacity-90 blur-[6cqw]" />
        <Quadradinhos
          colunas={14}
          linhas={4}
          semente={11}
          cor="bg-tinta"
          className="absolute inset-x-0 top-0 w-full opacity-25"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={perfil.avatarUrl}
          alt=""
          width={460}
          height={460}
          className="animate-carimbo relative aspect-square w-[54cqw] border-[1cqw] border-tinta object-cover shadow-2xl"
          style={em(0, { '--giro': '-2deg' } as React.CSSProperties)}
        />
        <Link
          href={`/${wrapped.username}/compartilhar`}
          className="absolute bottom-[3cqw] right-[4cqw] rounded-full bg-tinta/80 px-[3.5cqw] py-[1.5cqw] font-mono text-[3.2cqw] font-bold text-creme backdrop-blur transition hover:bg-tinta"
        >
          compartilhar ↗
        </Link>
      </div>

      <div className="flex flex-1 flex-col px-[7cqw] pt-[5cqw]">
        <div className="grid grid-cols-2 gap-x-[5cqw]">
          <Top titulo="Top linguagens" itens={linguagens.map((l) => l.nome)} atraso={400} />
          <Top titulo="Top repositórios" itens={repos.map((r) => r.nome)} atraso={600} />
        </div>

        <div className="mt-[5cqw] grid grid-cols-2 gap-x-[5cqw]">
          <div className="animate-entrar min-w-0" style={em(900)}>
            <p className="text-[3.2cqw] opacity-60">Estrelas recebidas</p>
            <p className="truncate font-titulo text-[8.5cqw] font-extrabold leading-tight text-chiclete">
              {fmt.format(numeros.estrelas)}
            </p>
          </div>
          <div className="animate-entrar min-w-0" style={em(1050)}>
            <p className="text-[3.2cqw] opacity-60">Persona</p>
            <p className="font-titulo text-[6.5cqw] font-extrabold leading-tight text-chiclete">{persona.titulo}</p>
          </div>
        </div>

        <div className="mt-auto pb-[4cqw]">
          <Suspense fallback={<div className="h-[12cqw]" />}>
            <ReacoesDoResumo wrapped={wrapped} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

// Lista numerada de 1 a 5, como no Wrapped do Spotify.
function Top({ titulo, itens, atraso }: { titulo: string; itens: string[]; atraso: number }) {
  return (
    <div className="animate-entrar min-w-0" style={em(atraso)}>
      <p className="text-[3.2cqw] opacity-60">{titulo}</p>
      <ol className="mt-[1.5cqw] flex flex-col gap-[0.6cqw]">
        {itens.slice(0, 5).map((nome, i) => (
          <li key={nome} className="flex gap-[2cqw] font-titulo text-[4.4cqw] font-bold leading-tight">
            <span className="opacity-60">{i + 1}</span>
            <span className="truncate">{nome}</span>
          </li>
        ))}
        {itens.length === 0 && <li className="text-[3.6cqw] opacity-60">—</li>}
      </ol>
    </div>
  )
}

// Busca a contagem de reações no servidor e entrega para o formulário (cliente).
async function ReacoesDoResumo({ wrapped }: { wrapped: WrappedRow }) {
  const contagem = await getReactionCounts(wrapped.id, wrapped.username)
  return <Reacoes wrappedId={wrapped.id} usuario={wrapped.username} contagem={contagem} />
}
