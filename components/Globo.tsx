// Planeta Terra girando, só com CSS e SVG (sem imagem nem biblioteca).
// O mapa é uma grade de 48 × 24 pontos (cada um = 7,5° de longitude e de
// latitude), desenhada à mão abaixo: '#' é terra. Duas cópias do mapa passam
// por trás de um círculo em loop, e um degradê por cima dá o volume da esfera.

const MAPA = [
  '..................###...........................',
  '..........#####...####........######............',
  '..######.#######..####.....##..##############...',
  '..##################.##....###################..',
  '.......#############..#....#####################',
  '........###########....#.#######################',
  '........##########.....###.####################.',
  '........######.........######.######.#######.#..',
  '.........####.....#..########.####..######......',
  '...........###.......#########.##.###..####.....',
  '............###.....#########..#....#.##........',
  '..............####.....######........##.##......',
  '.............#######......#####.....#.####......',
  '..............######......#####.......####......',
  '..............#####.......####..#...#######.....',
  '..............####........###.......########....',
  '..............###.........#.........#..####..#..',
  '..............##..............................#.',
  '..............##................................',
  '................................................',
  '.................##.............................',
  '.....###.....######.......#####......####......',
  '................................................',
  '................................................',
]

const PONTOS = MAPA.flatMap((linha, y) =>
  [...linha.padEnd(48, '.').slice(0, 48)].flatMap((c, x) => (c === '#' ? [{ x, y }] : [])),
)

function Mapa() {
  return (
    <svg viewBox="0 0 48 24" preserveAspectRatio="none" className="h-full w-1/2 shrink-0" aria-hidden>
      {PONTOS.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.36} className="fill-limao" />
      ))}
    </svg>
  )
}

export function Globo({ className = '' }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Planeta Terra girando"
      className={`relative aspect-square overflow-hidden rounded-full bg-eletrico shadow-[0_0_12cqw_rgba(43,43,255,0.55)] ${className}`}
    >
      {/* Faixa com 2 mapas (cada um com 2× a largura do globo: 360° de
          longitude, dos quais 180° aparecem). Anda metade da faixa e volta. */}
      <div className="animate-girar absolute inset-y-0 left-0 flex w-[400%]">
        <Mapa />
        <Mapa />
      </div>
      {/* Sombra e brilho: transformam o círculo chapado numa esfera. */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,rgba(255,255,255,0.28),transparent_35%,rgba(0,0,0,0.6)_78%)]" />
    </div>
  )
}
