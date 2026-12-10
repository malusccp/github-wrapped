// Música de fundo dos stories, gerada no navegador com a Web Audio API.
// Não usa arquivo nenhum: é um loop lo-fi de 4 compassos (pad, baixo, arpejo
// e bateria) composto aqui mesmo, então não tem problema de direito autoral.
//
// O estado é um só para o site inteiro ("som ligado ou não") e vive neste
// módulo, que sobrevive à navegação entre telas (o Next troca só a página).
// O navegador só deixa tocar som depois de um gesto da pessoa (clique), por
// isso o som é ligado no clique de "Abrir o presente" ou no botão do player.
// Só é importado por Client Components.

const BPM = 86
const PASSO = 60 / BPM / 4 // duração de uma semicolcheia, em segundos
const VOLUME = 0.32

// Progressão: Lá menor 9 → Fá maj7 → Dó maj7 → Sol 6 (notas MIDI).
const ACORDES = [
  { baixo: 33, notas: [57, 60, 64, 67, 71] },
  { baixo: 29, notas: [53, 57, 60, 64] },
  { baixo: 36, notas: [55, 59, 60, 64] },
  { baixo: 31, notas: [55, 59, 62, 64] },
]
// Em quais semicolcheias (0–15) de cada compasso toca cada instrumento.
const BUMBO = [0, 7, 10]
const CAIXA = [4, 12]
const ARPEJO = [0, 3, 6, 8, 11, 14]
const BAIXO = [0, 7, 10]

let ctx: AudioContext | null = null
let mestre: GainNode | null = null
let ruido: AudioBuffer | null = null
let relogio: ReturnType<typeof setInterval> | null = null
let proximo = 0 // quando toca o próximo passo (tempo do AudioContext)
let passo = 0 // contador de semicolcheias desde o início

let ligado = false
let abafado = false
let ativo = false // o player está aberto?
const ouvintes = new Set<() => void>()

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

// ------------------------------------------------------------ estado público

export function somLigado() {
  return ligado
}

export function assinarSom(fn: () => void) {
  ouvintes.add(fn)
  return () => {
    ouvintes.delete(fn)
  }
}

export function ligarSom() {
  ligado = true
  iniciar()
  ajustarVolume()
  ouvintes.forEach((fn) => fn())
}

export function desligarSom() {
  ligado = false
  ajustarVolume()
  ouvintes.forEach((fn) => fn())
}

// Durante o vídeo a música some para a voz aparecer.
export function abafarMusica(sim: boolean) {
  abafado = sim
  ajustarVolume()
}

// O player avisa quando abre e fecha: fora dos stories não toca nada.
export function playerAberto(sim: boolean) {
  ativo = sim
  if (sim && ligado) iniciar()
  ajustarVolume()
}

// ------------------------------------------------------------------ motor

function iniciar() {
  if (typeof window === 'undefined') return
  if (!ctx) {
    ctx = new AudioContext()
    const compressor = ctx.createDynamicsCompressor()
    compressor.connect(ctx.destination)
    mestre = ctx.createGain()
    mestre.gain.value = 0
    mestre.connect(compressor)
    // 1 segundo de ruído branco, para a bateria.
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const dados = ruido.getChannelData(0)
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1
  }
  ctx.resume().catch(() => {})
  if (!relogio) {
    proximo = ctx.currentTime + 0.1
    // Agenda as notas com um pouco de antecedência (padrão da Web Audio),
    // assim o ritmo não atrasa quando a página está ocupada.
    relogio = setInterval(agendar, 25)
  }
}

function ajustarVolume() {
  if (!ctx || !mestre) return
  const alvo = ligado && ativo && !abafado ? VOLUME : 0
  const agora = ctx.currentTime
  mestre.gain.cancelScheduledValues(agora)
  mestre.gain.setValueAtTime(mestre.gain.value, agora)
  mestre.gain.linearRampToValueAtTime(alvo, agora + (alvo > 0 ? 1.2 : 0.5))
  // Desligado de vez (não só abafado): suspende o áudio para não gastar CPU.
  if (!ligado || !ativo) {
    setTimeout(() => {
      if (ctx && (!ligado || !ativo)) ctx.suspend().catch(() => {})
    }, 700)
  }
}

function agendar() {
  if (!ctx) return
  while (proximo < ctx.currentTime + 0.12) {
    tocarPasso(passo, proximo)
    passo++
    proximo += PASSO
  }
}

function tocarPasso(n: number, t: number) {
  const noCompasso = n % 16
  const compasso = Math.floor(n / 16)
  const acorde = ACORDES[compasso % ACORDES.length]
  // A bateria entra depois do 1º ciclo de acordes (começo mais calmo).
  const comBateria = compasso >= 4

  if (noCompasso === 0) pad(acorde.notas, t, PASSO * 16)
  if (BAIXO.includes(noCompasso)) nota(hz(acorde.baixo), t, 0.5, 'sine', 0.22, 0.01)
  if (ARPEJO.includes(noCompasso)) {
    const i = (ARPEJO.indexOf(noCompasso) + compasso) % acorde.notas.length
    nota(hz(acorde.notas[i] + 12), t, 0.45, 'triangle', 0.05, 0.005)
  }
  if (comBateria) {
    if (BUMBO.includes(noCompasso)) bumbo(t)
    if (CAIXA.includes(noCompasso)) batida(t, 'bandpass', 1800, 0.12, 0.18)
    if (noCompasso % 2 === 0) batida(t, 'highpass', 7000, noCompasso % 4 === 2 ? 0.035 : 0.02, 0.05)
  }
}

function nota(freq: number, t: number, dur: number, tipo: OscillatorType, vol: number, ataque: number) {
  const osc = ctx!.createOscillator()
  const g = ctx!.createGain()
  osc.type = tipo
  osc.frequency.value = freq
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + ataque)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g).connect(mestre!)
  osc.start(t)
  osc.stop(t + dur + 0.05)
}

// Acorde longo e abafado (filtro passa-baixa), com as vozes levemente
// desafinadas entre si para soar "quente".
function pad(notas: number[], t: number, dur: number) {
  const filtro = ctx!.createBiquadFilter()
  filtro.type = 'lowpass'
  filtro.frequency.value = 900
  const g = ctx!.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.045, t + 0.8)
  g.gain.setValueAtTime(0.045, t + dur - 0.6)
  g.gain.linearRampToValueAtTime(0, t + dur + 0.2)
  filtro.connect(g).connect(mestre!)
  for (const n of notas) {
    for (const desafino of [-6, 6]) {
      const osc = ctx!.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.value = hz(n)
      osc.detune.value = desafino
      osc.connect(filtro)
      osc.start(t)
      osc.stop(t + dur + 0.3)
    }
  }
}

function bumbo(t: number) {
  const osc = ctx!.createOscillator()
  const g = ctx!.createGain()
  osc.frequency.setValueAtTime(120, t)
  osc.frequency.exponentialRampToValueAtTime(45, t + 0.12)
  g.gain.setValueAtTime(0.5, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
  osc.connect(g).connect(mestre!)
  osc.start(t)
  osc.stop(t + 0.4)
}

function batida(t: number, tipo: BiquadFilterType, freq: number, vol: number, dur: number) {
  const fonte = ctx!.createBufferSource()
  fonte.buffer = ruido
  const filtro = ctx!.createBiquadFilter()
  filtro.type = tipo
  filtro.frequency.value = freq
  const g = ctx!.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  fonte.connect(filtro).connect(g).connect(mestre!)
  fonte.start(t)
  fonte.stop(t + dur + 0.02)
}
