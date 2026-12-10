'use client'

import { Suspense, useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import Link from 'next/link'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { DURACAO_TELA_MS, TELAS, indiceDaTela } from '@/lib/telas'

// Player de stories. Fica no layout de [tela], então NÃO remonta ao trocar
// de tela: só o {children} (a tela) muda, e a barra continua viva.
//
// Como funciona o avanço automático: o segmento da tela atual é uma animação
// CSS que enche em DURACAO_TELA_MS. Quando ela termina (onAnimationEnd), o
// player chama router.push para a próxima tela. Pausar = pausar a animação.

type Params = { usuario: string; tela?: string }

export function Player({ children }: { children: React.ReactNode }) {
  const area = useRef<HTMLDivElement>(null)

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-6">
      {/* useParams() lê a URL, que só existe na requisição: com Cache
          Components precisa de <Suspense>. O fallback (barra vazia) vai no
          HTML estático. */}
      <Suspense fallback={<Barra atual={-1} pausado />}>
        <Controles area={area} />
      </Suspense>

      <div ref={area} className="flex flex-1 cursor-pointer select-none flex-col">
        {children}
      </div>

      <Suspense fallback={<div className="h-10" />}>
        <Navegacao />
      </Suspense>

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
  const pausado = pausadoPeloUsuario || segurando || modalAberto

  // Antes da primeira tela fica a capa; depois da última não há nada.
  const irPara = useCallback(
    (i: number) => {
      if (i < 0) router.push(`/${usuario}`)
      else if (i < TELAS.length) router.push(`/${usuario}/${TELAS[i].slug}`)
    },
    [router, usuario],
  )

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

    const interativo = (e: Event) =>
      e.target instanceof Element && e.target.closest('a, button, input') !== null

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

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <Barra atual={atual} pausado={pausado} onFim={ultima ? undefined : () => irPara(atual + 1)} />
      </div>
      <button
        type="button"
        onClick={() => setPausadoPeloUsuario((p) => !p)}
        disabled={modalAberto}
        aria-label={pausadoPeloUsuario ? 'Continuar' : 'Pausar'}
        className="w-6 text-sm text-white/70 hover:text-white disabled:opacity-30"
      >
        {pausadoPeloUsuario ? '▶' : '❚❚'}
      </button>
    </div>
  )
}

function Barra({
  atual,
  pausado,
  onFim,
}: {
  atual: number
  pausado: boolean
  onFim?: () => void
}) {
  return (
    <div className="flex gap-1.5 py-3" aria-label={`Tela ${atual + 1} de ${TELAS.length}`}>
      {TELAS.map((t, i) => (
        <div key={t.slug} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
          {i < atual && <div className="h-full w-full bg-white" />}
          {i === atual && (
            <div
              // key muda a cada tela: o React recria a div e a animação recomeça do zero.
              key={atual}
              className="animate-encher h-full w-0 bg-white"
              style={{
                animationDuration: `${DURACAO_TELA_MS}ms`,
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

// Links "Anterior" e "Próxima": navegação com <Link> (acessível, funciona
// sem mouse e faz prefetch sozinho quando aparece na tela).
function Navegacao() {
  const { usuario, atual } = useTelaAtual()
  const anterior = atual === 0 ? `/${usuario}` : `/${usuario}/${TELAS[atual - 1].slug}`
  const proxima = atual < TELAS.length - 1 ? `/${usuario}/${TELAS[atual + 1].slug}` : null

  return (
    <nav className="flex items-center justify-between pt-4 text-sm text-white/70">
      <Link href={anterior} className="rounded-full px-3 py-2 hover:bg-white/10 hover:text-white">
        ‹ {atual === 0 ? 'Capa' : 'Anterior'}
      </Link>
      <span className="hidden text-xs text-white/40 sm:block">← → navegam · espaço pausa</span>
      {proxima ? (
        <Link href={proxima} className="rounded-full px-3 py-2 hover:bg-white/10 hover:text-white">
          Próxima ›
        </Link>
      ) : (
        <Link
          href={`/${usuario}/${TELAS[0].slug}`}
          className="rounded-full px-3 py-2 hover:bg-white/10 hover:text-white"
        >
          Ver de novo ↺
        </Link>
      )}
    </nav>
  )
}
