'use client'

import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import Link from 'next/link'
import { assinarSom, desligarSom, ligarSom, playerAberto, somLigado } from '@/lib/som'
import { useParams, usePathname, useRouter } from 'next/navigation'
import {
  DURACAO_TELA_MS,
  EVENTO_DURACAO,
  EVENTO_ESPERAR,
  EVENTO_FIM,
  EVENTO_PAUSA,
  TELAS,
  duracaoDaTela as tempoDaTela,
  indiceDaTela,
} from '@/lib/telas'

// Player de stories. Fica no layout de [tela], então NÃO remonta ao trocar
// de tela: só o {children} (a tela) muda, e a barra continua viva.
//
// Como funciona o avanço automático: o segmento da tela atual é uma animação
// CSS que enche em DURACAO_TELA_MS. Quando ela termina (onAnimationEnd), o
// player chama router.push para a próxima tela. Pausar = pausar a animação.

type Params = { usuario: string; tela?: string }

const BOTAO = 'flex h-[10cqw] w-[9cqw] items-center justify-center opacity-80 hover:opacity-100'

export function Player({ children }: { children: React.ReactNode }) {
  const area = useRef<HTMLDivElement>(null)

  return (
    // Tela cheia (fixed) por cima do cabeçalho do site, como os stories no
    // celular. O modal de Compartilhar usa z-50, então continua por cima.
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black">
      {/* Coluna do card: a largura é o menor valor entre a tela e o que cabe
          na altura mantendo 9:16 (sobra espaço para a navegação embaixo). */}
      {/* `group` + faixas laterais (sm:px-20): passar o mouse no card ou ao
          lado dele mostra as setas. */}
      <div className="group relative sm:px-20">
        <div className="@container flex w-[min(100vw,calc(100dvh*9/16))] flex-col sm:w-[min(calc(100vw-1rem),calc((100dvh-2rem)*9/16))]">
          {/* No celular (abaixo de sm) o card ocupa a tela inteira, sem borda,
            como os stories do Instagram: a largura é a da tela e a altura,
            a da tela também (fica 9:16 ou um pouco mais alto).
            Do sm para cima, aspect-[9/16]: o card tem sempre a mesma proporção.
            O @container fica na coluna (mesma largura do card), e não no
            card: assim até o arredondado do card (rounded-[4cqw]) é medido
            pela largura dele. As telas usam cqw (% da largura do card),
            então o texto cresce e diminui junto com o card. */}
          <div className="relative h-dvh w-full overflow-hidden sm:aspect-[9/16] sm:h-auto sm:rounded-[4cqw] sm:shadow-2xl sm:ring-1 sm:ring-creme/15">
            {/* useParams() lê a URL, que só existe na requisição: com Cache
              Components precisa de <Suspense>. O fallback (barra vazia) vai
              no HTML estático. */}
            <div className="absolute inset-x-0 top-0 z-10 px-[3cqw] pt-[2.5cqw]">
              <Suspense fallback={<Barra atual={-1} pausado />}>
                <Controles area={area} />
              </Suspense>
            </div>

            <div ref={area} className="absolute inset-0 cursor-pointer select-none">
              {children}
            </div>
          </div>
        </div>
        <Suspense>
          <Setas />
        </Suspense>
      </div>

      <Suspense>
        <ContarVisualizacao />
      </Suspense>
    </div>
  )
}

// Registra 1 visualização quando o player abre (POST na API Route).
// Como o player não remonta entre telas, o efeito roda uma vez por Wrapped.
// O sessionStorage evita contar de novo ao recarregar a página na mesma aba
// (e também a segunda execução do efeito que o React faz em desenvolvimento).
function ContarVisualizacao() {
  const { usuario } = useParams<Params>()

  useEffect(() => {
    const chave = `visto:${usuario.toLowerCase()}`
    if (sessionStorage.getItem(chave)) return
    sessionStorage.setItem(chave, '1')

    fetch(`/api/wrapped/${encodeURIComponent(usuario)}/view`, { method: 'POST' }).catch(() => {
      // Falhar em contar uma visualização não deve atrapalhar quem está vendo.
      sessionStorage.removeItem(chave)
    })
  }, [usuario])

  return null
}

// Saber em qual tela estamos e se o modal de Compartilhar está aberto.
// Com a intercepting route, a URL vira /usuario/compartilhar, mas useParams()
// continua devolvendo a tela que está desenhada por baixo (o Resumo). Por isso
// o modal é detectado pelo usePathname(), que é sempre a URL real.
function useTelaAtual() {
  const { usuario, tela } = useParams<Params>()
  const pathname = usePathname()
  const indice = indiceDaTela(tela ?? '')
  const modalAberto = indice === -1 || pathname !== `/${usuario}/${tela}`
  return { usuario, atual: indice === -1 ? TELAS.length - 1 : indice, modalAberto }
}

function Controles({ area }: { area: RefObject<HTMLDivElement | null> }) {
  const router = useRouter()
  const { usuario, atual, modalAberto } = useTelaAtual()
  const [pausadoPeloUsuario, setPausadoPeloUsuario] = useState(false)
  const [segurando, setSegurando] = useState(false)

  const ultima = atual === TELAS.length - 1
  // Tela interativa (quiz) esperando a resposta: o tempo não corre.
  const [espera, setEspera] = useState<{ tela: number; ativa: boolean } | null>(null)
  const esperando = espera?.tela === atual && espera.ativa
  const pausado = pausadoPeloUsuario || segurando || modalAberto || esperando

  useEffect(() => {
    function aoEsperar(e: Event) {
      const tela = indiceDaTela(window.location.pathname.split('/')[2] ?? '')
      setEspera({ tela, ativa: (e as CustomEvent<boolean>).detail })
    }
    window.addEventListener(EVENTO_ESPERAR, aoEsperar)
    return () => window.removeEventListener(EVENTO_ESPERAR, aoEsperar)
  }, [])

  // Uma tela com vídeo avisa a duração real; ela vale só para aquela tela.
  // Nessa tela a barra só mostra o progresso: quem manda avançar é o vídeo,
  // quando termina (assim ele nunca é cortado no meio).
  const [duracaoDaTela, setDuracaoDaTela] = useState<{ tela: number; ms: number } | null>(null)
  const temVideo = duracaoDaTela?.tela === atual
  const duracao = temVideo && duracaoDaTela ? duracaoDaTela.ms : tempoDaTela(atual)
  // Som do site (música de fundo e voz dos vídeos): um botão só.
  const ligado = useSyncExternalStore(assinarSom, somLigado, () => false)
  useEffect(() => {
    playerAberto(true)
    return () => playerAberto(false)
  }, [])

  // A tela é descoberta pela URL no momento do aviso (e não pelo `atual`),
  // porque o vídeo pode carregar antes de o player atualizar o estado.
  useEffect(() => {
    function aoReceber(e: Event) {
      const tela = indiceDaTela(window.location.pathname.split('/')[2] ?? '')
      setDuracaoDaTela({ tela, ms: (e as CustomEvent<number>).detail })
    }
    window.addEventListener(EVENTO_DURACAO, aoReceber)
    return () => window.removeEventListener(EVENTO_DURACAO, aoReceber)
  }, [])

  // Avisa a tela (o vídeo) quando o player pausa ou continua.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_PAUSA, { detail: pausado }))
  }, [pausado])

  // Antes da primeira tela fica a capa; depois da última não há nada.
  const irPara = useCallback(
    (i: number) => {
      if (i < 0) router.push(`/${usuario}`)
      else if (i < TELAS.length) router.push(`/${usuario}/${TELAS[i].slug}`)
    },
    [router, usuario],
  )

  // A tela com vídeo terminou: agora sim, próxima tela.
  useEffect(() => {
    function aoTerminar() {
      if (indiceDaTela(window.location.pathname.split('/')[2] ?? '') === atual) irPara(atual + 1)
    }
    window.addEventListener(EVENTO_FIM, aoTerminar)
    return () => window.removeEventListener(EVENTO_FIM, aoTerminar)
  }, [atual, irPara])

  // Prefetch da próxima tela: quando o tempo acabar, ela já está carregada.
  useEffect(() => {
    if (!ultima) router.prefetch(`/${usuario}/${TELAS[atual + 1].slug}`)
  }, [router, usuario, atual, ultima])

  // Teclado: ← volta, → avança, espaço pausa/continua.
  useEffect(() => {
    if (modalAberto) return
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') irPara(atual + 1)
      else if (e.key === 'ArrowLeft') irPara(atual - 1)
      else if (e.key === ' ') {
        e.preventDefault()
        setPausadoPeloUsuario((p) => !p)
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [atual, modalAberto, irPara])

  // Clique na tela: terço esquerdo volta, o resto avança.
  // Segurar o dedo/mouse pausa (como nos stories). Links e botões dentro da
  // tela continuam funcionando normalmente.
  useEffect(() => {
    const el = area.current
    if (!el || modalAberto) return

    const SEGURAR_MS = 250
    let inicio = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    const interativo = (e: Event) => e.target instanceof Element && e.target.closest('a, button, input') !== null

    function aoPressionar(e: PointerEvent) {
      if (interativo(e)) return
      inicio = Date.now()
      timer = setTimeout(() => setSegurando(true), SEGURAR_MS)
    }

    function aoSoltar(e: PointerEvent) {
      clearTimeout(timer)
      setSegurando(false)
      if (!inicio || interativo(e)) return
      const foiClique = Date.now() - inicio < SEGURAR_MS
      inicio = 0
      if (!foiClique) return

      const caixa = el!.getBoundingClientRect()
      const x = e.clientX - caixa.left
      irPara(x < caixa.width / 3 ? atual - 1 : atual + 1)
    }

    function aoCancelar() {
      clearTimeout(timer)
      setSegurando(false)
      inicio = 0
    }

    el.addEventListener('pointerdown', aoPressionar)
    el.addEventListener('pointerup', aoSoltar)
    el.addEventListener('pointerleave', aoCancelar)
    el.addEventListener('pointercancel', aoCancelar)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('pointerdown', aoPressionar)
      el.removeEventListener('pointerup', aoSoltar)
      el.removeEventListener('pointerleave', aoCancelar)
      el.removeEventListener('pointercancel', aoCancelar)
    }
  }, [area, atual, modalAberto, irPara])

  // Os botões são maiores que os ícones (9×10 cqw, uns 34×38px no celular):
  // o ícone continua pequeno, mas é fácil acertar com o dedo.
  return (
    <div className="-mt-[2.5cqw] -mr-[1.5cqw] flex items-center text-[4cqw] mix-blend-difference text-white">
      <div className="mr-[1cqw] flex-1">
        <Barra
          atual={atual}
          pausado={pausado}
          duracao={duracao}
          onFim={ultima || temVideo ? undefined : () => irPara(atual + 1)}
        />
      </div>
      <button
        type="button"
        onClick={() => (ligado ? desligarSom() : ligarSom())}
        aria-label={ligado ? 'Desligar o som' : 'Ligar o som'}
        aria-pressed={ligado}
        className={BOTAO}
      >
        <span className="block w-[5.5cqw]">{ligado ? <IconeSomLigado /> : <IconeSomDesligado />}</span>
      </button>
      <button
        type="button"
        onClick={() => setPausadoPeloUsuario((p) => !p)}
        disabled={modalAberto}
        aria-label={pausadoPeloUsuario ? 'Continuar' : 'Pausar'}
        className={`${BOTAO} disabled:opacity-30`}
      >
        {pausadoPeloUsuario ? '▶' : '❚❚'}
      </button>
      <Link href={`/${usuario}`} aria-label="Sair dos stories" className={BOTAO}>
        ✕
      </Link>
    </div>
  )
}

function Barra({
  atual,
  pausado,
  duracao = DURACAO_TELA_MS,
  onFim,
}: {
  atual: number
  pausado: boolean
  duracao?: number
  onFim?: () => void
}) {
  return (
    <div className="flex gap-[1cqw] py-[1.5cqw]" aria-label={`Tela ${atual + 1} de ${TELAS.length}`}>
      {TELAS.map((t, i) => (
        <div key={t.slug} className="h-[0.9cqw] min-h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
          {i < atual && <div className="h-full w-full bg-white" />}
          {i === atual && (
            <div
              // key muda a cada tela: o React recria a div e a animação recomeça do zero.
              key={atual}
              className="animate-encher h-full w-0 bg-white"
              style={{
                animationDuration: `${duracao}ms`,
                animationPlayState: pausado ? 'paused' : 'running',
              }}
              onAnimationEnd={onFim}
            />
          )}
        </div>
      ))}
    </div>
  )
}

// Setas dos lados do card, escondidas até o mouse passar por cima (no
// celular não aparecem: lá se toca no card). São <Link>: acessíveis pelo
// teclado (aparecem ao receber foco) e fazem prefetch sozinhas.
function Setas() {
  const { usuario, atual } = useTelaAtual()
  const anterior = atual === 0 ? `/${usuario}` : `/${usuario}/${TELAS[atual - 1].slug}`
  const ultima = atual === TELAS.length - 1
  const proxima = ultima ? `/${usuario}/${TELAS[0].slug}` : `/${usuario}/${TELAS[atual + 1].slug}`
  const estilo =
    'absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-creme opacity-0 transition hover:bg-white/25 focus-visible:opacity-100 group-hover:opacity-100 sm:flex'

  return (
    <>
      <Link
        href={anterior}
        aria-label={atual === 0 ? 'Voltar para a capa' : 'Tela anterior'}
        className={`${estilo} left-4`}
      >
        <Seta direcao="esquerda" />
      </Link>
      <Link href={proxima} aria-label={ultima ? 'Ver de novo' : 'Próxima tela'} className={`${estilo} right-4`}>
        {ultima ? <span className="text-xl">↺</span> : <Seta direcao="direita" />}
      </Link>
    </>
  )
}

function Seta({ direcao }: { direcao: 'esquerda' | 'direita' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={direcao === 'esquerda' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

// Ícones de som (SVG desenhado aqui, sem biblioteca). Usam currentColor.
function IconeSomLigado() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mx-auto h-[4.4cqw] w-[4.4cqw]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  )
}

function IconeSomDesligado() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mx-auto h-[4.4cqw] w-[4.4cqw]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </svg>
  )
}
