import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getWrapped } from '@/lib/wrapped'
import { TELAS } from '@/lib/telas'
import { BotaoAtualizar } from '@/components/Formularios'
import { em } from '@/components/cartaz'
import { BotaoAbrir } from '@/components/BotaoAbrir'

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

  // Capa no mesmo formato 9:16 dos stories: um "presente" com fita, que a
  // pessoa abre no botão Começar.
  return (
    // A caixa de fora só mede (é o @container); o cartão de dentro tem o
    // espaçamento. Se os dois fossem o mesmo elemento, o padding em cqw seria
    // medido pela tela inteira e, numa tela larga, espremeria o conteúdo.
    <div className="@container aspect-[9/16] w-[min(calc(100vw-2rem),calc((100dvh-8rem)*9/16))]">
      <div className="relative flex h-full flex-col items-center overflow-hidden rounded-[4cqw] bg-eletrico px-[7cqw] pb-[7cqw] pt-[10cqw] text-center text-creme shadow-2xl">
        {/* Fita do presente: uma faixa vertical e uma horizontal. */}
        <span aria-hidden className="absolute inset-y-0 left-1/2 w-[9cqw] -translate-x-1/2 bg-vermelho/90" />
        <span aria-hidden className="absolute inset-x-0 top-[44%] h-[9cqw] bg-vermelho/90" />

        <p className="animate-entrar relative font-mono text-[3.6cqw] text-limao">&gt; wrapped_{wrapped.year}</p>
        <h1
          className="animate-entrar relative mt-[3cqw] font-titulo text-[14cqw] font-extrabold leading-[0.88] tracking-[-0.04em]"
          style={em(100)}
        >
          Seu ano chegou embrulhado.
        </h1>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={perfil.avatarUrl}
          alt={`Avatar de ${perfil.login}`}
          width={160}
          height={160}
          className="animate-carimbo relative mt-[7cqw] h-[34cqw] w-[34cqw] rounded-[5cqw] border-[1.5cqw] border-limao bg-limao"
          style={em(400, { '--giro': '-5deg' } as React.CSSProperties)}
        />
        <p
          className="animate-entrar relative mt-[4cqw] font-titulo text-[8cqw] font-extrabold leading-none"
          style={em(600)}
        >
          {perfil.nome}
        </p>
        <p className="relative font-mono text-[3.6cqw] opacity-70">@{perfil.login}</p>

        <div className="relative mt-auto flex w-full flex-col items-center gap-[3cqw]">
          <BotaoAbrir
            href={`/${wrapped.username}/${TELAS[0].slug}`}
            className="animate-entrar w-full rounded-full bg-limao py-[4cqw] font-titulo text-[6cqw] font-extrabold text-tinta transition hover:scale-[1.03] hover:bg-creme"
            style={em(800)}
          >
            Abrir o presente →
          </BotaoAbrir>
          <BotaoAtualizar usuario={wrapped.username} />
          <p className="font-mono text-[3cqw] opacity-60">
            dados de {new Date(wrapped.updated_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
          </p>
        </div>
      </div>
    </div>
  )
}

function CapaEsqueleto() {
  return (
    <div className="aspect-[9/16] w-[min(calc(100vw-2rem),calc((100dvh-8rem)*9/16))] animate-pulse rounded-3xl bg-creme/10" />
  )
}
