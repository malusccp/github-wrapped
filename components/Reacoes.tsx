'use client'

import { useActionState } from 'react'
import { reagir, type EstadoReacao } from '@/lib/actions'
import type { ContagemReacoes, TipoReacao } from '@/lib/types'

const BOTOES: { tipo: TipoReacao; emoji: string; nome: string }[] = [
  { tipo: 'fogo', emoji: '🔥', nome: 'Fogo' },
  { tipo: 'palmas', emoji: '👏', nome: 'Palmas' },
  { tipo: 'uau', emoji: '😮', nome: 'Uau' },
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
      <div className="grid grid-cols-3 gap-[2cqw]">
        {BOTOES.map((b) => (
          <button
            key={b.tipo}
            type="submit"
            name="tipo"
            value={b.tipo}
            disabled={pendente}
            aria-label={`Reagir com ${b.nome}`}
            className={`flex items-center justify-center gap-[1.5cqw] rounded-[3cqw] border-[0.5cqw] py-[2cqw] font-mono text-[4.4cqw] font-bold transition hover:scale-105 disabled:cursor-wait disabled:opacity-60 ${
              estado.ultima === b.tipo ? 'border-limao bg-limao text-tinta' : 'border-creme/30 hover:border-creme'
            }`}
          >
            <span className="text-[6cqw]">{b.emoji}</span>
            <span className="tabular-nums">{contagem[b.tipo]}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-[4cqw] font-mono text-[3cqw] opacity-60">
        {pendente
          ? 'Enviando…'
          : estado.erro ?? (estado.ultima ? 'Valeu pela reação!' : 'Reaja a este Wrapped')}
      </p>
    </form>
  )
}
