import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getWrapped } from '@/lib/wrapped'
import { TELAS } from '@/lib/telas'
import { BotaoAtualizar } from '@/components/Formularios'

// Capa: /[usuario]. Rota dinâmica.
// params é dado da requisição: com Cache Components, quem lê precisa ficar
// dentro de <Suspense> para o resto da página ir no shell estático.
export default function CapaPage({ params }: PageProps<'/[usuario]'>) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 pb-16">
      <Suspense fallback={<CapaEsqueleto />}>
        <Capa params={params} />
      </Suspense>
    </main>
  )
}

async function Capa({ params }: Pick<PageProps<'/[usuario]'>, 'params'>) {
  const { usuario } = await params
  const wrapped = await getWrapped(usuario)
  if (!wrapped) notFound()

  const { perfil } = wrapped.data

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-fuchsia-600 via-purple-700 to-indigo-800 p-10 text-center shadow-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={perfil.avatarUrl}
        alt={`Avatar de ${perfil.login}`}
        width={128}
        height={128}
        className="h-32 w-32 rounded-full border-4 border-white/80"
      />
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-white/70">Wrapped {wrapped.year}</p>
        <h1 className="mt-2 text-4xl font-black">{perfil.nome}</h1>
        <p className="text-white/70">@{perfil.login}</p>
      </div>
      <Link
        href={`/${wrapped.username}/${TELAS[0].slug}`}
        className="rounded-full bg-white px-8 py-3 font-bold text-purple-800 transition hover:scale-105"
      >
        Começar
      </Link>
      <BotaoAtualizar usuario={wrapped.username} />
      <p className="text-xs text-white/60">
        Dados de {new Date(wrapped.updated_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
      </p>
    </div>
  )
}

function CapaEsqueleto() {
  return <div className="h-[420px] w-full max-w-sm animate-pulse rounded-3xl bg-neutral-900" />
}
