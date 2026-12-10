'use client'

import { useActionState } from 'react'
import { atualizarWrapped, gerarWrapped, type EstadoForm } from '@/lib/actions'

// Formulários que chamam Server Actions. São Client Components só para usar
// useActionState: ele guarda a resposta da action (erro/ok) e diz se ela
// ainda está rodando (pendente), para desabilitar o botão e mostrar "Gerando…".

const INICIAL: EstadoForm = { erro: null, ok: null }

export function FormGerar() {
  const [estado, acao, pendente] = useActionState(gerarWrapped, INICIAL)

  return (
    <form action={acao} className="flex w-full max-w-md flex-col gap-3">
      <div className="flex gap-2 rounded-full border border-neutral-700 bg-neutral-900 p-1.5 focus-within:border-fuchsia-500">
        <label htmlFor="usuario" className="sr-only">
          Usuário do GitHub
        </label>
        <input
          id="usuario"
          name="usuario"
          required
          maxLength={100}
          defaultValue={estado.valor}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="usuário do GitHub"
          disabled={pendente}
          className="min-w-0 flex-1 bg-transparent px-4 text-lg outline-none placeholder:text-neutral-500"
        />
        <button
          type="submit"
          disabled={pendente}
          className="rounded-full bg-fuchsia-500 px-6 py-3 font-bold text-white transition hover:bg-fuchsia-400 disabled:cursor-wait disabled:opacity-60"
        >
          {pendente ? 'Gerando…' : 'Gerar Wrapped'}
        </button>
      </div>
      <p aria-live="polite" className="min-h-6 text-sm text-red-400">
        {estado.erro}
      </p>
    </form>
  )
}

export function BotaoAtualizar({ usuario }: { usuario: string }) {
  const [estado, acao, pendente] = useActionState(atualizarWrapped, INICIAL)

  return (
    <form action={acao} className="flex flex-col items-center gap-2">
      <input type="hidden" name="usuario" value={usuario} />
      <button
        type="submit"
        disabled={pendente}
        className="rounded-full border border-white/40 px-5 py-2 text-sm font-semibold text-white/90 hover:bg-white/10 disabled:cursor-wait disabled:opacity-60"
      >
        {pendente ? 'Buscando no GitHub…' : '↻ Atualizar dados'}
      </button>
      <p aria-live="polite" className={`text-xs ${estado.erro ? 'text-red-200' : 'text-white/80'}`}>
        {estado.erro ?? estado.ok}
      </p>
    </form>
  )
}
