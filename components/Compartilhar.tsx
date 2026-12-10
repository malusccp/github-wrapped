import { notFound } from 'next/navigation'
import { getWrapped } from '@/lib/wrapped'

// Conteúdo de "Compartilhar", usado tanto na página completa quanto no modal.
// Server Component: os links de compartilhamento são <a> comuns, sem JS.

function urlDoSite() {
  if (process.env.SITE_URL) return process.env.SITE_URL
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return 'http://localhost:3000'
}

export async function Compartilhar({ usuario }: { usuario: string }) {
  const wrapped = await getWrapped(usuario)
  if (!wrapped) notFound()

  const link = `${urlDoSite()}/${wrapped.username}`
  const texto = `Olha o meu GitHub Wrapped ${wrapped.year}!`
  const destinos = [
    { nome: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${texto} ${link}`)}` },
    {
      nome: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(texto)}&url=${encodeURIComponent(link)}`,
    },
    {
      nome: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-2xl font-black">Compartilhar</h2>
        <p className="text-neutral-400">Wrapped {wrapped.year} de @{wrapped.data.perfil.login}</p>
      </div>
      <label className="flex flex-col gap-1 text-sm text-neutral-400">
        Link público
        <input
          readOnly
          value={link}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 font-mono text-white"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {destinos.map((d) => (
          <a
            key={d.nome}
            href={d.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
          >
            {d.nome}
          </a>
        ))}
      </div>
    </div>
  )
}
