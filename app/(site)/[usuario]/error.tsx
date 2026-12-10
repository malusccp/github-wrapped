'use client'

import { ErroTela } from '@/components/ErroTela'

// Erros inesperados na capa, nas telas e no compartilhar (ex.: Supabase fora
// do ar). retry() busca de novo os dados do segmento e renderiza outra vez.
export default function ErroUsuario({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErroTela error={error} retry={retry} titulo="Não deu para abrir este Wrapped" />
}
