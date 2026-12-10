import { Suspense } from 'react'
import Link from 'next/link'
import { FormGerar, GerarDoEndereco } from '@/components/Formularios'

// Aparece quando a capa ou uma tela chama notFound(): o usuário ainda não
// tem Wrapped salvo (ou não existe no GitHub), ou a tela não existe.
// Fica na pasta [usuario], então substitui também o player.
export default function UsuarioNaoEncontrado() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pb-16 text-center">
      <p className="text-7xl">🔍</p>
      <h1 className="text-3xl font-black">Wrapped não encontrado</h1>
      <p className="max-w-md text-neutral-400">
        Esse usuário ainda não tem uma retrospectiva por aqui, ou o endereço está errado. Se ele existe
        no GitHub, dá para gerar agora:
      </p>
      <Suspense fallback={<FormGerar />}>
        <GerarDoEndereco />
      </Suspense>
      <Link href="/" className="text-sm text-fuchsia-400 hover:underline">
        Voltar para o início
      </Link>
    </main>
  )
}
