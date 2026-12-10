'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { gerarESalvar } from './gerar'
import { anoEm } from './metrics'
import { addReaction, getWrapped } from './wrapped'
import type { TipoReacao } from './types'

// Server Actions: funções que rodam no servidor, mas que o formulário chama
// direto do navegador (o Next cria o endpoint sozinho). Tudo que chega aqui
// vem do usuário, então é validado antes de tocar no GitHub ou no banco.

// `valor` devolve o que foi digitado: depois de uma action o React limpa o
// formulário, e em caso de erro a pessoa não precisa digitar tudo de novo.
export type EstadoForm = { erro: string | null; ok: string | null; valor?: string }

// Regras de nome de usuário do GitHub: 1 a 39 caracteres, letras, números e
// hífen; não começa nem termina com hífen e não tem dois hífens seguidos.
const USUARIO_VALIDO = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const REACOES: TipoReacao[] = ['fogo', 'palmas', 'uau']

function lerUsuario(formData: FormData): string | null {
  const bruto = String(formData.get('usuario') ?? '')
    .trim()
    .replace(/^@/, '')
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\/.*$/, '')
  return USUARIO_VALIDO.test(bruto) ? bruto.toLowerCase() : null
}

// Invalida o cache de tudo que mostra esse Wrapped. As tags são as mesmas do
// cacheTag em lib/wrapped.ts. updateTag faz a próxima leitura buscar dado novo.
function invalidar(usuario: string) {
  updateTag(`wrapped-${usuario}`)
  updateTag('ranking')
}

// ---- gerarWrapped: formulário da Home ----

export async function gerarWrapped(_anterior: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const valor = String(formData.get('usuario') ?? '').slice(0, 100)
  const usuario = lerUsuario(formData)
  if (!usuario) {
    return { erro: 'Digite um usuário válido do GitHub (letras, números e hífen).', ok: null, valor }
  }

  // Se já existe o Wrapped deste ano, só abre. Poupa o limite da API do GitHub
  // (para buscar de novo existe o botão "Atualizar").
  const existente = await getWrapped(usuario)
  if (!existente || existente.year !== anoEm(new Date())) {
    try {
      const salvo = await gerarESalvar(usuario)
      if (!salvo) return { erro: `O usuário “${usuario}” não existe no GitHub.`, ok: null, valor }
    } catch (e) {
      return { erro: (e as Error).message, ok: null, valor }
    }
    invalidar(usuario)
  }

  // redirect() funciona lançando um erro especial; por isso fica fora do try/catch.
  redirect(`/${usuario}`)
}

// ---- atualizarWrapped: botão "Atualizar" da capa ----

const ESPERA_ATUALIZAR_MS = 60_000

export async function atualizarWrapped(_anterior: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuario = lerUsuario(formData)
  if (!usuario) return { erro: 'Usuário inválido.', ok: null }

  const existente = await getWrapped(usuario)
  if (existente && Date.now() - new Date(existente.updated_at).getTime() < ESPERA_ATUALIZAR_MS) {
    return { erro: 'Já foi atualizado há menos de 1 minuto. Espere um pouco.', ok: null }
  }

  // Expira o cache do GitHub ANTES de buscar: senão gerarESalvar receberia
  // as respostas guardadas (de até 1 hora atrás) e nada mudaria.
  updateTag(`github-${usuario}`)

  try {
    const salvo = await gerarESalvar(usuario)
    if (!salvo) return { erro: `O usuário “${usuario}” não existe mais no GitHub.`, ok: null }
  } catch (e) {
    return { erro: (e as Error).message, ok: null }
  }

  invalidar(usuario)
  return { erro: null, ok: 'Atualizado com os dados mais recentes do GitHub!' }
}

// ---- reagir: botões de reação do Resumo ----

export type EstadoReacao = { erro: string | null; ultima: TipoReacao | null }

export async function reagir(_anterior: EstadoReacao, formData: FormData): Promise<EstadoReacao> {
  const usuario = lerUsuario(formData)
  const wrappedId = String(formData.get('wrappedId') ?? '')
  const tipo = String(formData.get('tipo') ?? '') as TipoReacao

  if (!usuario || !UUID.test(wrappedId) || !REACOES.includes(tipo)) {
    return { erro: 'Reação inválida.', ultima: null }
  }

  try {
    await addReaction(wrappedId, tipo)
  } catch {
    return { erro: 'Não deu para salvar a reação. Tente de novo.', ultima: null }
  }

  invalidar(usuario)
  return { erro: null, ultima: tipo }
}
