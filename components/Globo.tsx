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

// Ícone do "outro eu": duas carinhas sobrepostas (você e ele) dentro de um
// anel com brilho, no lugar de uma foto (quem é continua em segredo).
export function IconeOutroEu({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id="anel-outro-eu" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8fd3" />
          <stop offset="0.5" stopColor="#2b2bff" />
          <stop offset="1" stopColor="#c8f53b" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="none" stroke="url(#anel-outro-eu)" strokeWidth="5" />
      <circle cx="47" cy="60" r="22" fill="none" stroke="#c8f53b" strokeWidth="3.5" />
      <circle cx="73" cy="60" r="22" fill="none" stroke="#ff8fd3" strokeWidth="3.5" />
      {/* olhos e sorrisos */}
      <circle cx="40" cy="56" r="2.6" fill="#c8f53b" />
      <circle cx="51" cy="56" r="2.6" fill="#c8f53b" />
      <path d="M39 65 q6.5 6 13 0" fill="none" stroke="#c8f53b" strokeWidth="3" strokeLinecap="round" />
      <circle cx="69" cy="56" r="2.6" fill="#ff8fd3" />
      <circle cx="80" cy="56" r="2.6" fill="#ff8fd3" />
      <path d="M68 65 q6.5 6 13 0" fill="none" stroke="#ff8fd3" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
