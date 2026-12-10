// Home (/). Rota estática.
// Etapa 4: formulário "Gerar Wrapped" (Server Action).
// Etapa 6: listas de mais vistos com <Suspense>.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-black tracking-tight sm:text-6xl">
        Seu ano no <span className="text-fuchsia-400">GitHub</span>
      </h1>
      <p className="text-lg text-neutral-400">
        Digite um usuário e veja a retrospectiva em telas, no estilo stories.
      </p>
      <p className="rounded-full border border-neutral-800 px-4 py-2 text-sm text-neutral-500">
        Formulário chega na Etapa 4
      </p>
    </main>
  )
}
