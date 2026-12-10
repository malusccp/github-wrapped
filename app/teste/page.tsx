// PÁGINA TEMPORÁRIA da Etapa 1: confere a camada de dados (GitHub + Supabase).
// Será apagada na Etapa 2. Uso: /teste?u=torvalds

import { Suspense } from 'react'
import { connection } from 'next/server'
import { getEvents, getRepos, getUser } from '@/lib/github'
import { calcularWrapped } from '@/lib/metrics'
import { getMaisVistos } from '@/lib/wrapped'

export default function TestePage({ searchParams }: PageProps<'/teste'>) {
  return (
    <main className="mx-auto max-w-3xl p-8 font-mono text-sm">
      <h1 className="mb-4 text-xl font-bold">Teste da camada de dados</h1>
      <Suspense fallback={<p>Conectando ao Supabase…</p>}>
        <TesteBanco />
      </Suspense>
      <Suspense fallback={<p>Buscando no GitHub…</p>}>
        <TesteGitHub searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function TesteBanco() {
  await connection()
  let erro: string | null = null
  let total = 0
  try {
    total = (await getMaisVistos(5)).length
  } catch (e) {
    erro = (e as Error).message
  }
  if (erro) return <p className="mb-4 text-red-600">Supabase falhou: {erro}</p>
  return <p className="mb-4 text-green-600">Supabase OK — {total} Wrapped(s) salvos.</p>
}

async function TesteGitHub({ searchParams }: Pick<PageProps<'/teste'>, 'searchParams'>) {
  const { u } = await searchParams
  const usuario = typeof u === 'string' && u ? u : 'octocat'

  const user = await getUser(usuario)
  if (!user) return <p className="text-red-600">Usuário “{usuario}” não existe no GitHub.</p>

  const [repos, eventos] = await Promise.all([getRepos(usuario), getEvents(usuario)])
  const dados = calcularWrapped(user, repos, eventos, new Date())

  return (
    <>
      <p className="mb-2">
        {repos.length} repositórios e {eventos.length} eventos lidos de <b>{user.login}</b>.
      </p>
      <pre className="overflow-auto rounded bg-neutral-100 p-4 dark:bg-neutral-900">
        {JSON.stringify(dados, null, 2)}
      </pre>
    </>
  )
}
