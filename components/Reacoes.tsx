'use client'

import { useActionState } from 'react'
import { reagir, type EstadoReacao } from '@/lib/actions'
import type { ContagemReacoes, TipoReacao } from '@/lib/types'

const BOTOES: { tipo: TipoReacao; nome: string; icone: React.ReactNode }[] = [
  {
    tipo: 'fogo',
    nome: 'Fogo',
    icone: (
      <path d="M12 3c1 3 4.5 4.6 4.5 9a4.5 4.5 0 0 1-9 0c0-1.8.8-3 1.7-3.9.2 1.4 1 2.2 2 2.4C10.6 8 11 5.6 12 3z" />
    ),
  },
  {
    tipo: 'palmas',
    nome: 'Palmas',
    icone: (
      <>
        <path d="M8 13V7.5a1.5 1.5 0 0 1 3 0V12m0-1V5.5a1.5 1.5 0 0 1 3 0V11m0 0V7.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a5 5 0 0 1-4-2l-2.4-3.3a1.5 1.5 0 0 1 2.4-1.8L8 14" />
        <path d="M18.5 2.5l-.8 1.8M21.5 5l-1.8.6" />
      </>
    ),
  },
  {
    tipo: 'uau',
    nome: 'Uau',
    icone: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="9" cy="10" r="0.6" fill="currentColor" />
        <circle cx="15" cy="10" r="0.6" fill="currentColor" />
        <ellipse cx="12" cy="15.5" rx="2" ry="2.3" />
      </>
    ),
  },
]

const INICIAL: EstadoReacao = { erro: null, ultima: null }

// As contagens vêm do servidor (props). Depois que a action salva, ela chama
// updateTag e o Next manda o Resumo renderizado de novo, já com o número novo.
export function Reacoes({
  wrappedId,
  usuario,
  contagem,
}: {
  wrappedId: string
  usuario: string
  contagem: ContagemReacoes
}) {
  const [estado, acao, pendente] = useActionState(reagir, INICIAL)

  return (
    <form action={acao} className="flex flex-col gap-[1.5cqw]">
      <input type="hidden" name="wrappedId" value={wrappedId} />
      <input type="hidden" name="usuario" value={usuario} />
      <div className="flex gap-[2.5cqw]">
        {BOTOES.map((b) => {
          const escolhida = estado.ultima === b.tipo
          return (
            <button
              key={b.tipo}
              type="submit"
              name="tipo"
              value={b.tipo}
              disabled={pendente}
              aria-label={`Reagir com ${b.nome} (${contagem[b.tipo]})`}
              className={`flex flex-1 items-center justify-center gap-[2cqw] rounded-full border-[0.5cqw] py-[2.4cqw] font-mono text-[4cqw] font-bold transition hover:-translate-y-[0.5cqw] disabled:cursor-wait disabled:opacity-60 ${
                escolhida
                  ? 'border-chiclete bg-chiclete text-tinta'
                  : 'border-creme/25 hover:border-chiclete hover:text-chiclete'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[5.4cqw] w-[5.4cqw]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                {b.icone}
              </svg>
              <span className="tabular-nums">{contagem[b.tipo]}</span>
            </button>
          )
        })}
      </div>
      {/* Sem texto fixo embaixo: só avisa quando há erro (leitores de tela
          também ouvem "enviando" e "valeu"). */}
      <p aria-live="polite" className={estado.erro ? 'font-mono text-[3cqw] text-chiclete' : 'sr-only'}>
        {pendente ? 'Enviando…' : (estado.erro ?? (estado.ultima ? 'Valeu pela reação!' : ''))}
      </p>
    </form>
  )
}
