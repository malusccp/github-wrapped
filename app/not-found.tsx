import Link from 'next/link'

// 404 geral: endereços que não batem com nenhuma rota (ex.: /a/b/c/d).
// Fica fora do grupo (site), por isso não tem o cabeçalho.
export default function NaoEncontrado() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-7xl font-black text-fuchsia-400">404</p>
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <Link href="/" className="rounded-full bg-fuchsia-500 px-6 py-3 font-bold text-white hover:bg-fuchsia-400">
        Ir para o início
      </Link>
    </main>
  )
}
