'use client'

import { useActionState } from 'react'
import { reagir, type EstadoReacao } from '@/lib/actions'
import type { ContagemReacoes, TipoReacao } from '@/lib/types'

// Ícones de traço (desenho do Lucide, licença ISC), todos com a mesma
// espessura. Em repouso ficam na cor do texto; ao escolher, ganham a cor da
// reação. O nome de cada um fica só no aria-label (leitores de tela).
const BOTOES: { tipo: TipoReacao; nome: string; cor: string; icone: React.ReactNode }[] = [
  {
    tipo: 'fogo',
    nome: 'fogo',
    cor: 'text-laranja',
    icone: (
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    ),
  },
  {
    tipo: 'palmas',
    nome: 'curti',
    cor: 'text-limao',
    icone: (
      <>
        <path d="M7 10v12" />
        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
      </>
    ),
  },
  {
    tipo: 'uau',
    nome: 'uau',
    cor: 'text-chiclete',
    icone: (
      <>
        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
        <path d="M20 3v4M22 5h-4" />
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
              className={`flex flex-1 items-center justify-center gap-[2.4cqw] rounded-full border-[0.5cqw] py-[2.6cqw] transition hover:-translate-y-[0.5cqw] disabled:cursor-wait disabled:opacity-60 ${
                escolhida ? `border-current bg-creme/10 ${b.cor}` : 'border-creme/20 text-creme hover:border-creme/50'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[5.6cqw] w-[5.6cqw] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                {b.icone}
              </svg>
              <span className="font-mono text-[4.4cqw] font-bold tabular-nums text-creme">{contagem[b.tipo]}</span>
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
