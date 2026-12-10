// loading.tsx: o Next envolve o page.tsx deste segmento num <Suspense> com
// este componente como fallback. Ele aparece na hora ao trocar de tela,
// enquanto a tela nova vem do servidor. O player (layout acima) continua na
// tela, porque o loading.tsx não envolve o layout. Preenche o card 9:16.
export default function CarregandoTela() {
  return (
    <div
      role="status"
      aria-label="Carregando a tela"
      className="flex h-full animate-pulse flex-col gap-[5cqw] bg-marinho px-[7cqw] pt-[16cqw]"
    >
      <div className="h-[3.5cqw] w-[35cqw] rounded-full bg-creme/20" />
      <div className="h-[22cqw] w-[80cqw] rounded-[2cqw] bg-creme/20" />
      <div className="h-[14cqw] w-[50cqw] rounded-[2cqw] bg-creme/15" />
      <div className="mt-[6cqw] grid grid-cols-7 gap-[1.5cqw]">
        {Array.from({ length: 21 }, (_, i) => (
          <span key={i} className="aspect-square rounded-[1cqw] bg-creme/10" />
        ))}
      </div>
    </div>
  )
}
