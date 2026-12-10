'use client'

import { useEffect, useState } from 'react'

// Número que conta de 0 até o valor final (Client Component pequeno: o resto
// da tela continua Server Component). Sem biblioteca: requestAnimationFrame
// com uma curva que desacelera no fim. Quem prefere menos movimento vê o
// número final direto.

const fmt = new Intl.NumberFormat('pt-BR')

export function Contador({
  valor,
  atraso = 0,
  duracao = 1400,
}: {
  valor: number
  atraso?: number
  duracao?: number
}) {
  const [atual, setAtual] = useState(0)

  useEffect(() => {
    let quadro = 0
    let inicio = 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      quadro = requestAnimationFrame(() => setAtual(valor))
      return () => cancelAnimationFrame(quadro)
    }
    const timer = setTimeout(() => {
      const passo = (t: number) => {
        if (!inicio) inicio = t
        const p = Math.min(1, (t - inicio) / duracao)
        setAtual(Math.round(valor * (1 - Math.pow(1 - p, 3))))
        if (p < 1) quadro = requestAnimationFrame(passo)
      }
      quadro = requestAnimationFrame(passo)
    }, atraso)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(quadro)
    }
  }, [valor, atraso, duracao])

  // O leitor de tela ouve o valor final, não a contagem.
  return (
    <span aria-label={fmt.format(valor)} className="tabular-nums">
      {fmt.format(atual)}
    </span>
  )
}
