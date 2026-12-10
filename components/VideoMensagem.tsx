'use client'

import { useEffect, useRef, useState } from 'react'
import { EVENTO_DURACAO, EVENTO_PAUSA } from '@/lib/telas'

// Vídeo da linguagem. O navegador só deixa tocar sozinho se estiver mudo,
// por isso ele começa mudo e tem um botão para ligar o som (o toque no botão
// conta como gesto da pessoa, e aí o som é permitido).
// Conversa com o player por eventos de janela:
// - ao saber a duração, avisa o player (a barra passa a durar o vídeo);
// - quando o player pausa ou continua, o vídeo acompanha.
function avisarDuracao(v: HTMLVideoElement) {
  if (!Number.isFinite(v.duration)) return
  // Um respiro de 400 ms depois do fim do vídeo antes de passar de tela.
  window.dispatchEvent(new CustomEvent(EVENTO_DURACAO, { detail: Math.round(v.duration * 1000) + 400 }))
}

export function VideoMensagem({ src, rotulo }: { src: string; rotulo: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [mudo, setMudo] = useState(true)

  // Se o vídeo já carregou antes de o React ligar o onLoadedMetadata
  // (página aberta direto, vídeo em cache), avisa a duração aqui.
  useEffect(() => {
    if (ref.current && ref.current.readyState >= 1) avisarDuracao(ref.current)
  }, [])

  useEffect(() => {
    function aoPausar(e: Event) {
      const v = ref.current
      if (!v) return
      if ((e as CustomEvent<boolean>).detail) v.pause()
      else v.play().catch(() => {})
    }
    window.addEventListener(EVENTO_PAUSA, aoPausar)
    return () => window.removeEventListener(EVENTO_PAUSA, aoPausar)
  }, [])

  return (
    <>
      <video
        ref={ref}
        src={src}
        aria-label={rotulo}
        autoPlay
        muted={mudo}
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => avisarDuracao(e.currentTarget)}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={() => {
          const v = ref.current
          if (!v) return
          v.muted = !mudo
          setMudo(!mudo)
          if (v.paused) v.play().catch(() => {})
        }}
        className="absolute right-[5cqw] top-[11.5cqw] z-10 rounded-full bg-tinta/80 px-[3.5cqw] py-[1.8cqw] font-mono text-[3.4cqw] font-bold text-creme backdrop-blur hover:bg-tinta"
      >
        {mudo ? '🔇 toque para ouvir' : '🔊 som ligado'}
      </button>
    </>
  )
}
