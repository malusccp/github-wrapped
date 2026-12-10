import { Suspense } from 'react'
import Link from 'next/link'
import { FormGerar } from '@/components/Formularios'
import { ListaEsqueleto, ListaWrappeds, metricaViews } from '@/components/ListaWrappeds'
import { AnoPixelado } from '@/components/AnoPixelado'
import { em } from '@/components/cartaz'
import { getMaisVistos, getRecentes } from '@/lib/wrapped'

// Home (/). Rota estática: o título e o formulário vão no HTML gerado no build.
// As duas listas ficam em <Suspense> independentes: cada uma aparece quando
// os seus dados chegam, sem esperar a outra, e o resto da página não espera
// nenhuma das duas.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-6 pb-20 pt-8">
      <section className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-6">
          <p className="animate-entrar font-mono text-sm text-limao">&gt; retrospectiva_dev</p>
          <h1
            className="animate-entrar font-titulo text-6xl font-extrabold leading-[0.9] tracking-[-0.04em] sm:text-7xl"
            style={em(100)}
          >
            Seu ano no GitHub, <span className="text-limao">em stories.</span>
          </h1>
          <p className="animate-entrar max-w-md text-lg text-creme/70" style={em(200)}>
            Linguagens, repositório destaque, seu horário de programar e a sua carta de persona dev. Digite um
            usuário para começar.
          </p>
          <div className="animate-entrar" style={em(300)}>
            <FormGerar />
          </div>
        </div>
        <Suspense fallback={<div className="aspect-[15/5]" />}>
          <AnoPixelado className="w-full text-[clamp(10px,2.4vw,22px)]" />
        </Suspense>
      </section>

      <div className="grid gap-12 md:grid-cols-2">
        <section className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between border-b-2 border-creme pb-2">
            <h2 className="font-titulo text-3xl font-extrabold tracking-tight">Mais vistos</h2>
            <Link href="/ranking" className="font-mono text-sm text-limao hover:underline">
              ver ranking →
            </Link>
          </div>
          <Suspense fallback={<ListaEsqueleto />}>
            <MaisVistos />
          </Suspense>
        </section>

        <section className="flex flex-col gap-4">
          <div className="border-b-2 border-creme pb-2">
            <h2 className="font-titulo text-3xl font-extrabold tracking-tight">Gerados agora há pouco</h2>
          </div>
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
