import { Player } from '@/components/Player'

// Layout do player. Ele fica no route group (player), e não em [tela]/layout.tsx:
// um layout pertence ao segmento da pasta onde está, e o segmento [tela] muda
// de valor a cada tela (numeros → linguagens), o que fazia o layout remontar.
// Aqui o layout pertence ao nível de [usuario], que não muda entre as telas:
// o Next mantém o Player montado e troca só o page.tsx. A barra não remonta.
// O grupo também deixa a capa e /compartilhar fora do player.
export default function PlayerLayout({ children }: LayoutProps<'/[usuario]'>) {
  return <Player>{children}</Player>
}
