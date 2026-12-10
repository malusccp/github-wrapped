import { Player } from '@/components/Player'

// Layout do player: envolve todas as telas /[usuario]/[tela].
// Ao navegar de /fulano/numeros para /fulano/linguagens, o Next mantém este
// layout montado e troca só o page.tsx. A barra de progresso não remonta.
export default function TelaLayout({ children }: LayoutProps<'/[usuario]/[tela]'>) {
  return <Player>{children}</Player>
}
