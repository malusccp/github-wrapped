'use client'

import { useActionState } from 'react'
import { usePathname } from 'next/navigation'
import { atualizarWrapped, gerarWrapped, type EstadoForm } from '@/lib/actions'

// Formulários que chamam Server Actions. São Client Components só para usar
// useActionState: ele guarda a resposta da action (erro/ok) e diz se ela
// ainda está rodando (pendente), para desabilitar o botão e mostrar "Gerando…".

const INICIAL: EstadoForm = { erro: null, ok: null }

// `inicial`: valor que já vem no campo (usado na página 404 do usuário).
export function FormGerar({ inicial }: { inicial?: string }) {
  const [estado, acao, pendente] = useActionState(gerarWrapped, INICIAL)

  return (
    <form action={acao} className="flex w-full max-w-md flex-col gap-2">
      {/* Campo com cara de terminal: "$ wrapped" antes do que a pessoa digita. */}
      <div className="flex items-center gap-2 rounded-xl border-2 border-creme/25 bg-black/40 p-1.5 pl-4 font-mono focus-within:border-limao">
        <label htmlFor="usuario" className="sr-only">
          Usuário do GitHub
        </label>
        <span aria-hidden className="shrink-0 text-limao">
          $ wrapped
        </span>
        <input
          id="usuario"
          name="usuario"
          required
          maxLength={100}
          defaultValue={estado.valor ?? inicial}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="seu-usuario"
          disabled={pendente}
          className="min-w-0 flex-1 bg-transparent py-2 text-lg caret-limao outline-none placeholder:text-creme/30"
        />
        <button
          type="submit"
          disabled={pendente}
          className="shrink-0 rounded-lg bg-limao px-4 py-2.5 font-bold text-tinta transition hover:bg-creme disabled:cursor-wait disabled:opacity-60"
        >
          {pendente ? 'gerando…' : 'gerar ↵'}
        </button>
      </div>
      <p aria-live="polite" className="min-h-6 font-mono text-sm text-laranja">
        {estado.erro}
      </p>
    </form>
  )
}

// O not-found.tsx não recebe params. O usuário digitado sai do endereço
// (usePathname), para o formulário já vir preenchido.
export function GerarDoEndereco() {
  const usuario = decodeURIComponent(usePathname().split('/')[1] ?? '')
  return <FormGerar inicial={usuario} />
}

export function BotaoAtualizar({ usuario }: { usuario: string }) {
  const [estado, acao, pendente] = useActionState(atualizarWrapped, INICIAL)

  return (
    <form action={acao} className="flex flex-col items-center gap-2">
      <input type="hidden" name="usuario" value={usuario} />
      <button
        type="submit"
        disabled={pendente}
        className="rounded-full border-2 border-current px-4 py-1.5 font-mono text-xs font-bold opacity-80 hover:opacity-100 disabled:cursor-wait disabled:opacity-50"
      >
        {pendente ? 'buscando no GitHub…' : '↻ atualizar dados'}
      </button>
      <p aria-live="polite" className="font-mono text-xs opacity-80">
        {estado.erro ?? estado.ok}
      </p>
    </form>
  )
}
