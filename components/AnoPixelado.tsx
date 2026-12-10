import { cacheLife } from 'next/cache'
import { em } from './cartaz'

// O ano escrito com os quadradinhos do gráfico de contribuições, numa fonte
// de 3×5 pixels. Os quadradinhos acendem em sequência.

const DIGITOS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '001', '001'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
}

// Com Cache Components, ler a hora atual numa página estática precisa de
// 'use cache': o ano fica guardado e é recalculado uma vez por dia.
async function anoAtual() {
  'use cache'
  cacheLife('days')
  return String(new Date().getFullYear())
}

export async function AnoPixelado({ className = '' }: { className?: string }) {
  const ano = await anoAtual()
  // Monta as 5 linhas: cada dígito tem 3 colunas e há 1 coluna vazia entre eles.
  const linhas = Array.from({ length: 5 }, (_, l) =>
    ano
      .split('')
      .map((d) => DIGITOS[d][l])
      .join('0'),
  )
  const colunas = linhas[0].length

  return (
    <div
      role="img"
      aria-label={ano}
      className={`grid gap-[0.35em] ${className}`}
      style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}
    >
      {linhas.flatMap((linha, l) =>
        linha.split('').map((c, col) => (
          <span
            key={`${l}-${col}`}
            className={`animate-acender aspect-square rounded-[0.2em] ${c === '1' ? 'bg-limao' : 'bg-creme/8'}`}
            style={em(200 + col * 45 + l * 30)}
          />
        )),
      )}
    </div>
  )
}
