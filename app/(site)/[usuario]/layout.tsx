// Recebe o slot @modal (parallel route) além do children.
// Quando o usuário clica em "Compartilhar", o modal aparece aqui por cima
// da tela atual, sem trocar o children.
export default function UsuarioLayout({ children, modal }: LayoutProps<'/[usuario]'>) {
  return (
    <>
      {children}
      {modal}
    </>
  )
}
