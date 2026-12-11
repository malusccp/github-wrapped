'use client'

import { useEffect, useState } from 'react'
import { EVENTO_ESPERAR } from '@/lib/telas'

// Quiz da tela Novidades: "quantos repositórios você criou?".
// Tocar numa opção revela a resposta. Enquanto ninguém escolhe, a tela fica
// parada: o quiz avisa o player para esperar (EVENTO_ESPERAR) e só libera o
// tempo da tela depois da escolha. Os botões não avançam a tela (o player
// ignora cliques em botões).

export function Quiz({ certa, opcoes, children }: { certa: number; opcoes: number[]; children: React.ReactNode }) {
  const [escolha, setEscolha] = useState<number | null>(null)
  const mostrar = escolha !== null

  // Segura o player enquanto não há resposta; solta ao sair da tela.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_ESPERAR, { detail: !mostrar }))
    return () => {
      window.dispatchEvent(new CustomEvent(EVENTO_ESPERAR, { detail: false }))
    }
  }, [mostrar])

  return (
    <div className="flex flex-col gap-[4cqw]">
      <div className="grid grid-cols-3 gap-[2.5cqw]">
        {opcoes.map((n) => {
          const acertou = mostrar && n === certa
          const errou = mostrar && escolha === n && n !== certa
          return (
            <button
              key={n}
              type="button"
              disabled={mostrar}
              onClick={() => setEscolha(n)}
              className={`rounded-[3cqw] border-[0.7cqw] border-current py-[3cqw] font-mono text-[7cqw] font-bold transition ${
                acertou ? 'scale-105 bg-tinta text-limao' : errou ? 'line-through opacity-40' : 'hover:bg-black/10'
              } ${mostrar && !acertou && !errou ? 'opacity-40' : ''}`}
            >
              {n}
            </button>
          )
        })}
      </div>
      <div aria-live="polite" className="min-h-[30cqw]">
        {mostrar && (
          <div className="animate-entrar">
            <p className="font-mono text-[3.6cqw] font-bold uppercase">
              {escolha === certa ? 'Acertou! ✔' : 'Quase! A resposta é…'}
            </p>
            {children}
          </div>
        )}
      </div>
    </div>
  )
}
