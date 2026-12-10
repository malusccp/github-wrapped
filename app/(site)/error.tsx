'use client'

import { ErroTela } from '@/components/ErroTela'

// Erros na Home e no Ranking (ex.: falha ao ler as listas do banco).
// Fica abaixo do layout (site), então o cabeçalho continua na tela.
export default function ErroSite({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErroTela error={error} retry={retry} />
}
