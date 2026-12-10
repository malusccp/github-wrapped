'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { EVENTO_DURACAO, EVENTO_FIM, EVENTO_PAUSA } from '@/lib/telas'
import { abafarMusica, assinarSom, somLigado } from '@/lib/som'
import { Contador } from './Contador'

// Tela "mensagem" com vídeo, em três partes:
//   1. intro: "alguém tem uma mensagem especial para você…"
//   2. o vídeo da linguagem (sem legenda; começa mudo, regra dos navegadores)
//   3. final: "JavaScript foi 88% dos seus repositórios", com 100 quadradinhos
// Só depois do final a tela avisa o player para avançar (EVENTO_FIM), então o
// vídeo nunca é cortado. O tempo só corre com o player despausado.
// O som segue o botão do player (lib/som.ts): ligado, o vídeo toca com voz e
// a música de fundo some enquanto ele passa.

const INTRO_MS = 2800
const FINAL_MS = 4000
const PASSO_MS = 100

type Fase = 'intro' | 'video' | 'final'

export function VideoMensagem({
  src,
  linguagem,
  percentual,
  posicao,
}: {
  src: string
  linguagem: string
  percentual: number
  posicao: string
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [fase, setFase] = useState<Fase>('intro')
  const faseRef = useRef<Fase>('intro')
  const pausado = useRef(false)

  const ligado = useSyncExternalStore(assinarSom, somLigado, () => false)

  function mudarFase(f: Fase) {
    faseRef.current = f
    setFase(f)
    abafarMusica(f === 'video')
    if (f === 'video') video.current?.play().catch(() => {})
  }

  // O vídeo acompanha o botão de som do player.
  useEffect(() => {
    if (video.current) video.current.muted = !ligado
  }, [ligado])

  // Saindo da tela no meio do vídeo, a música volta.
  useEffect(() => () => abafarMusica(false), [])

  // Relógio que só anda com o player despausado: controla o fim da intro e
  // o fim da parte final.
  useEffect(() => {
    let decorrido = 0
    const timer = setInterval(() => {
      if (pausado.current) return
      const f = faseRef.current
      if (f === 'video') return
      decorrido += PASSO_MS
      if (f === 'intro' && decorrido >= INTRO_MS) {
        decorrido = 0
        mudarFase('video')
      } else if (f === 'final' && decorrido >= FINAL_MS) {
        clearInterval(timer)
        window.dispatchEvent(new Event(EVENTO_FIM))
      }
    }, PASSO_MS)
    return () => clearInterval(timer)
  }, [])

  // Pausa e som vindos do player.
  useEffect(() => {
    function aoPausar(e: Event) {
      pausado.current = (e as CustomEvent<boolean>).detail
      const v = video.current
      if (!v || faseRef.current !== 'video') return
      if (pausado.current) v.pause()
      else v.play().catch(() => {})
    }
    window.addEventListener(EVENTO_PAUSA, aoPausar)
    return () => window.removeEventListener(EVENTO_PAUSA, aoPausar)
  }, [])

  // Se o vídeo já carregou antes de o React ligar o onLoadedMetadata
  // (página aberta direto, vídeo em cache), avisa a duração aqui.
  useEffect(() => {
    if (video.current && video.current.readyState >= 1) avisarDuracao(video.current)
  }, [])

  return (
    <section className="relative h-full overflow-hidden bg-tinta text-creme">
      <video
        ref={video}
        src={src}
        aria-label={`Mensagem em vídeo do ${linguagem}`}
        muted
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => avisarDuracao(e.currentTarget)}
        onEnded={() => mudarFase('final')}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* 1. Intro, por cima do vídeo (que espera carregado). */}
      <div
        className={`absolute inset-0 flex flex-col justify-center gap-[6cqw] bg-eletrico px-[8cqw] transition-opacity duration-700 ${
          fase === 'intro' ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <span className="animate-carimbo text-[22cqw] leading-none" style={{ '--giro': '-8deg' } as React.CSSProperties}>
          💌
        </span>
        <p className="animate-entrar font-titulo text-[11cqw] font-extrabold leading-[0.92] tracking-[-0.03em]" style={{ animationDelay: '300ms' }}>
          Alguém tem uma mensagem especial para você…
        </p>
      </div>

      {/* 3. Final: a porcentagem em 100 quadradinhos. */}
      {fase === 'final' && (
        <div className="animate-entrar absolute inset-0 flex flex-col justify-center bg-tinta/85 px-[8cqw] backdrop-blur-sm">
          <p className="font-mono text-[3.6cqw] text-limao">&gt; {posicao}</p>
          <p className="mt-[2cqw] font-titulo text-[13cqw] font-extrabold leading-[0.9] tracking-[-0.03em]">{linguagem}</p>
          <p className="mt-[3cqw] text-[5cqw] leading-tight">
            foi <b className="font-mono text-[9cqw] text-limao"><Contador valor={percentual} duracao={1200} />%</b> dos
            seus repositórios
          </p>
          <div aria-hidden className="mt-[7cqw] grid grid-cols-10 gap-[1.2cqw]">
            {Array.from({ length: 100 }, (_, i) => (
              <span
                key={i}
                className={`animate-acender aspect-square rounded-[0.8cqw] ${i < percentual ? 'bg-limao' : 'bg-creme/10'}`}
                style={{ animationDelay: `${i * 12}ms` }}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

// Duração total da tela para a barra do player: intro + vídeo + final.
function avisarDuracao(v: HTMLVideoElement) {
  if (!Number.isFinite(v.duration)) return
  const ms = INTRO_MS + Math.round(v.duration * 1000) + FINAL_MS
  window.dispatchEvent(new CustomEvent(EVENTO_DURACAO, { detail: ms }))
}
