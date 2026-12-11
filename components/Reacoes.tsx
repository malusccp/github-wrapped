'use client'

import { useActionState } from 'react'
import { reagir, type EstadoReacao } from '@/lib/actions'
import type { ContagemReacoes, TipoReacao } from '@/lib/types'

// Ícones cheios (não só contorno), grandes e cada um na sua cor, com o nome
// ao lado: dá para reconhecer de primeira.
const BOTOES: { tipo: TipoReacao; nome: string; cor: string; icone: React.ReactNode }[] = [
  {
    tipo: 'fogo',
    nome: 'fogo',
    cor: 'text-laranja',
    icone: (
      <path
        d="M12 1.5c.9 3.4 6 5.6 6 11.3a6 6 0 0 1-12 0c0-2.6 1.1-4.2 2.4-5.4.2 2 1.3 3.1 2.6 3.3C10.4 7.4 10.9 4.3 12 1.5z"
        fill="currentColor"
      />
    ),
  },
  {
    tipo: 'palmas',
    nome: 'palmas',
    cor: 'text-limao',
    icone: (
      <>
        <path
          d="M6.5 11.5V6.2a1.6 1.6 0 0 1 3.2 0v4.3h.6V4.4a1.6 1.6 0 0 1 3.2 0v6.1h.6V5.6a1.6 1.6 0 0 1 3.2 0v5.6h.5V8.4a1.6 1.6 0 0 1 3.2 0v6.2a8.3 8.3 0 0 1-8.3 8.3h-.6a7.2 7.2 0 0 1-5.8-2.9l-3.4-4.6a1.7 1.7 0 0 1 2.7-2l.9 1.2z"
          fill="currentColor"
        />
        <path d="M3 4.5l1.6 1.3M5.5 1.8l.6 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    tipo: 'uau',
    nome: 'uau',
    cor: 'text-chiclete',
    icone: (
      <>
        <circle cx="12" cy="12" r="10.5" fill="currentColor" />
        <ellipse cx="8.4" cy="9.6" rx="1.4" ry="1.8" fill="#121117" />
        <ellipse cx="15.6" cy="9.6" rx="1.4" ry="1.8" fill="#121117" />
        <ellipse cx="12" cy="16.2" rx="2.6" ry="3" fill="#121117" />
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
              className={`flex flex-1 items-center justify-center gap-[2cqw] rounded-full border-[0.5cqw] py-[2.2cqw] transition hover:-translate-y-[0.5cqw] disabled:cursor-wait disabled:opacity-60 ${
                escolhida ? 'border-current bg-creme/10' : 'border-creme/20 hover:border-creme/50'
              } ${b.cor}`}
            >
              <svg viewBox="0 0 24 24" className="h-[7cqw] w-[7cqw] shrink-0" aria-hidden>
                {b.icone}
              </svg>
              <span className="flex flex-col items-start leading-none">
                <span className="font-mono text-[4.4cqw] font-bold tabular-nums text-creme">{contagem[b.tipo]}</span>
                <span className="font-mono text-[2.6cqw] text-creme/60">{b.nome}</span>
              </span>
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
