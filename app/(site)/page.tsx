import { FormGerar } from '@/components/Formularios'

// Home (/). Rota estática: o formulário é um Client Component, mas o HTML
// dele é gerado no build. Etapa 6: listas de mais vistos com <Suspense>.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-6 pb-16 text-center">
      <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
        Seu ano no <span className="text-fuchsia-400">GitHub</span>
      </h1>
      <p className="text-lg text-neutral-400">
        Digite um usuário e veja a retrospectiva em telas, no estilo stories.
      </p>
      <FormGerar />
    </main>
  )
}
