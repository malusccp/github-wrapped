// loading.tsx: o Next envolve o page.tsx deste segmento num <Suspense> com
// este componente como fallback. Ele aparece na hora ao trocar de tela,
// enquanto a tela nova vem do servidor. O player (layout acima) continua na
// tela, porque o loading.tsx não envolve o layout.
export default function CarregandoTela() {
  return (
    <div
      role="status"
      aria-label="Carregando a tela"
      className="flex flex-1 animate-pulse flex-col justify-center gap-6 rounded-3xl bg-white/5 p-8"
    >
      <div className="h-3 w-32 rounded-full bg-white/15" />
      <div className="h-14 w-40 rounded-xl bg-white/15" />
      <div className="h-4 w-56 rounded-full bg-white/10" />
      <div className="h-14 w-48 rounded-xl bg-white/15" />
      <div className="h-4 w-44 rounded-full bg-white/10" />
    </div>
  )
}
