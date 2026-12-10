// PÁGINA TEMPORÁRIA: confere a camada de dados e, com ?salvar=1, grava o
// Wrapped no banco para testar as rotas. Apagar na Etapa 4, quando o
// formulário da Home (Server Action) assumir esse papel.
// Uso: /teste?u=torvalds   ou   /teste?u=torvalds&salvar=1

import { Suspense } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { getEvents, getRepos, getUser } from '@/lib/github'
import { calcularWrapped } from '@/lib/metrics'
import { gerarESalvar } from '@/lib/gerar'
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
    total = (await getMaisVistos(50)).length
  } catch (e) {
    erro = (e as Error).message
  }
  if (erro) return <p className="mb-4 text-red-600">Supabase falhou: {erro}</p>
  return <p className="mb-4 text-green-600">Supabase OK — {total} Wrapped(s) salvos.</p>
}

async function TesteGitHub({ searchParams }: Pick<PageProps<'/teste'>, 'searchParams'>) {
  const { u, salvar } = await searchParams
  const usuario = typeof u === 'string' && u ? u : 'octocat'

  if (salvar === '1') {
    const salvo = await gerarESalvar(usuario)
    if (!salvo) return <p className="text-red-600">Usuário “{usuario}” não existe no GitHub.</p>
    return (
      <p>
        Salvo! Abrir:{' '}
        <Link className="underline" href={`/${salvo.username}`}>
          /{salvo.username}
        </Link>
      </p>
    )
  }

  const user = await getUser(usuario)
  if (!user) return <p className="text-red-600">Usuário “{usuario}” não existe no GitHub.</p>

  const [repos, eventos] = await Promise.all([getRepos(usuario), getEvents(usuario)])
  const dados = calcularWrapped(user, repos, eventos, new Date())

  return (
    <>
      <p className="mb-2">
        {repos.length} repositórios e {eventos.length} eventos lidos de <b>{user.login}</b>.
      </p>
      <pre className="overflow-auto rounded bg-neutral-900 p-4">{JSON.stringify(dados, null, 2)}</pre>
    </>
  )
}
