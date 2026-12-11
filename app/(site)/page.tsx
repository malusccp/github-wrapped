import { Suspense } from 'react'
import Link from 'next/link'
import { FormGerar } from '@/components/Formularios'
import { CartoesEsqueleto, CartoesWrappeds } from '@/components/ListaWrappeds'
import { AnoPixelado } from '@/components/AnoPixelado'
import { em } from '@/components/cartaz'
import { getMaisVistos } from '@/lib/wrapped'

// Home (/). Rota estática: o título e o formulário vão no HTML gerado no build.
// Os mais vistos e o ano pixelado ficam em <Suspense> independentes: cada um
// aparece quando os seus dados chegam, e o resto da página não espera.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-6 pb-20 pt-8">
      {/* grid-cols-1 = minmax(0,1fr): a coluna nunca fica mais larga que a tela
          (sem isso, no celular a página passava de 375px e o navegador
          diminuía o zoom de tudo). */}
      <section className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <p className="animate-entrar font-mono text-sm text-limao">&gt; retrospectiva_dev</p>
          <h1
            className="animate-entrar font-titulo text-6xl font-extrabold leading-[0.9] tracking-[-0.04em] sm:text-7xl"
            style={em(100)}
          >
            Abra o seu ano <span className="text-limao">de código.</span>
          </h1>
          <p className="animate-entrar max-w-md text-lg text-creme/70" style={em(200)}>
            Suas linguagens, um recado da sua favorita, a sua carta de persona e alguém que programa igualzinho a você.
            Digite um usuário do GitHub e abra o presente.
          </p>
          <div className="animate-entrar" style={em(300)}>
            <FormGerar />
          </div>
        </div>
        <Suspense fallback={<div className="aspect-[15/5]" />}>
          <AnoPixelado className="w-full text-[clamp(10px,2.4vw,22px)]" />
        </Suspense>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-creme pb-2">
          <h2 className="font-titulo text-2xl font-extrabold tracking-tight sm:text-3xl">Os mais abertos</h2>
          <Link href="/ranking" className="shrink-0 py-2 font-mono text-sm text-limao hover:underline">
            ver ranking →
          </Link>
        </div>
        <Suspense fallback={<CartoesEsqueleto />}>
          <MaisVistos />
        </Suspense>
      </section>
    </main>
  )
}

async function MaisVistos() {
  const itens = await getMaisVistos(5)
  return <CartoesWrappeds itens={itens} />
}
