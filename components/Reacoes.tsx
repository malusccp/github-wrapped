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
    <form action={acao} className="flex flex-col gap-2">
      <input type="hidden" name="wrappedId" value={wrappedId} />
      <input type="hidden" name="usuario" value={usuario} />
      <div className="flex gap-2">
        {BOTOES.map((b) => (
          <button
            key={b.tipo}
            type="submit"
            name="tipo"
            value={b.tipo}
            disabled={pendente}
            aria-label={`Reagir com ${b.nome}`}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 font-bold transition hover:scale-105 disabled:cursor-wait disabled:opacity-60 ${
              estado.ultima === b.tipo ? 'bg-white text-purple-800' : 'bg-white/15 hover:bg-white/25'
            }`}
          >
            <span className="text-xl">{b.emoji}</span>
            <span className="tabular-nums">{contagem[b.tipo]}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-5 text-xs text-white/70">
        {pendente
          ? 'Enviando…'
          : estado.erro ?? (estado.ultima ? 'Valeu pela reação!' : 'Reaja a este Wrapped')}
      </p>
    </form>
  )
}
