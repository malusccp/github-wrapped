'use client'

import { Fragment, useEffect, useRef, useState } from 'react'

// Faz a tela recomeçar do zero quando a pessoa sai e volta.
// Com Cache Components, o Next guarda as páginas visitadas escondidas (com o
// <Activity> do React), com o estado de antes: o quiz voltaria respondido e
// o vídeo, no fim. Quando a página fica escondida, os efeitos são desmontados;
// ao aparecer de novo, rodam outra vez. Aqui, nessa volta, a `key` muda e
// tudo dentro é montado de novo (estado limpo e animações do começo).
// O intervalo mínimo ignora o desmonta-e-monta imediato que o React faz em
// desenvolvimento (Strict Mode), que não é uma volta de verdade.
export function NovaVisita({ children }: { children: React.ReactNode }) {
  const [visita, setVisita] = useState(0)
  const saiuEm = useRef<number | null>(null)

  useEffect(() => {
    // Voltou depois de um tempo escondida: remonta no próximo quadro. O
    // agendamento não é cancelado na limpeza de propósito: em desenvolvimento
    // o React desmonta e monta de novo na hora, e isso não pode desfazê-lo.
    if (saiuEm.current !== null && performance.now() - saiuEm.current > 300) {
      requestAnimationFrame(() => setVisita((v) => v + 1))
    }
    return () => {
      saiuEm.current = performance.now()
    }
  }, [])

  return <Fragment key={visita}>{children}</Fragment>
}
