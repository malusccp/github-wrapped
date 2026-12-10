import { Suspense } from 'react'
import Link from 'next/link'
import { FormGerar } from '@/components/Formularios'
import { ListaEsqueleto, ListaWrappeds, metricaViews } from '@/components/ListaWrappeds'
import { getMaisVistos, getRecentes } from '@/lib/wrapped'

// Home (/). Rota estática: o título e o formulário vão no HTML gerado no build.
// As duas listas ficam em <Suspense> independentes: cada uma aparece quando
// os seus dados chegam, sem esperar a outra, e o resto da página não espera
// nenhuma das duas.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center gap-16 px-6 pb-16 pt-12">
      <section className="flex w-full flex-col items-center gap-6 text-center">
        <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
          Seu ano no <span className="text-fuchsia-400">GitHub</span>
        </h1>
        <p className="text-lg text-neutral-400">
          Digite um usuário e veja a retrospectiva em telas, no estilo stories.
        </p>
        <FormGerar />
      </section>

      <div className="grid w-full gap-10 md:grid-cols-2">
        <section className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold">Mais vistos</h2>
            <Link href="/ranking" className="text-sm text-fuchsia-400 hover:underline">
              Ver ranking
            </Link>
          </div>
          <Suspense fallback={<ListaEsqueleto />}>
            <MaisVistos />
          </Suspense>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Gerados recentemente</h2>
          <Suspense fallback={<ListaEsqueleto />}>
            <Recentes />
          </Suspense>
        </section>
      </div>
    </main>
  )
}

async function MaisVistos() {
  const itens = await getMaisVistos(5)
  return <ListaWrappeds itens={itens} metrica={metricaViews} numerada />
}

async function Recentes() {
  const itens = await getRecentes(5)
  return <ListaWrappeds itens={itens} metrica={(i) => String(i.year)} />
}
