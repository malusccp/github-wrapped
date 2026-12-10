import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import { supabase } from './supabase'
import type { ContagemReacoes, ItemRanking, TipoReacao, WrappedData, WrappedRow } from './types'

// Leitura e escrita das tabelas `wrapped` e `reactions`.
// As LEITURAS usam 'use cache': as telas leem do banco sem ir ao Supabase a
// cada visita. As Server Actions chamam updateTag com as mesmas tags depois
// de gravar, então a próxima leitura já vem com o dado novo.
// As ESCRITAS nunca são cacheadas.

// Wrapped mais recente do usuário (o ano é o maior salvo).
export async function getWrapped(usuario: string): Promise<WrappedRow | null> {
  return wrappedCacheado(usuario.toLowerCase())
}

async function wrappedCacheado(usuario: string): Promise<WrappedRow | null> {
  'use cache'
  cacheLife('days')
  cacheTag(`wrapped-${usuario}`)

  const { data, error } = await supabase()
    .from('wrapped')
    .select('*')
    .eq('username', usuario)
    .order('year', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(`Erro ao ler o Wrapped: ${error.message}`)
  return data as WrappedRow | null
}

// Cria ou regrava o Wrapped de (usuário, ano).
export async function saveWrapped(
  usuario: string,
  ano: number,
  dados: WrappedData,
): Promise<WrappedRow> {
  const { data, error } = await supabase()
    .from('wrapped')
    .upsert(
      {
        username: usuario.toLowerCase(),
        year: ano,
        data: dados,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'username,year' },
    )
    .select()
    .single()

  if (error) throw new Error(`Erro ao salvar o Wrapped: ${error.message}`)
  return data as WrappedRow
}

// Recebe o usuário só para marcar a tag: reagir() invalida `wrapped-${usuario}`.
export async function getReactionCounts(wrappedId: string, usuario: string): Promise<ContagemReacoes> {
  'use cache'
  cacheLife('days')
  cacheTag(`wrapped-${usuario}`)

  const { data, error } = await supabase()
    .from('reactions')
    .select('kind')
    .eq('wrapped_id', wrappedId)

  if (error) throw new Error(`Erro ao ler reações: ${error.message}`)

  const contagem: ContagemReacoes = { fogo: 0, palmas: 0, uau: 0 }
  for (const r of data as { kind: TipoReacao }[]) contagem[r.kind]++
  return contagem
}

export async function addReaction(wrappedId: string, tipo: TipoReacao): Promise<void> {
  const { error } = await supabase().from('reactions').insert({ wrapped_id: wrappedId, kind: tipo })
  if (error) throw new Error(`Erro ao salvar reação: ${error.message}`)
}

export async function incrementViews(wrappedId: string): Promise<void> {
  const { error } = await supabase().rpc('increment_views', { w: wrappedId })
  if (error) throw new Error(`Erro ao registrar visualização: ${error.message}`)
}

// ---- Ranking (usa a view wrapped_reactions do schema.sql) ----
// Cache curto ('minutes'): visualizações mudam o tempo todo e não vale
// invalidar a cada uma. Reações e Wrappeds novos invalidam a tag 'ranking'.

export async function getMaisVistos(limite = 10): Promise<ItemRanking[]> {
  'use cache'
  cacheLife('minutes')
  cacheTag('ranking')

  const { data, error } = await supabase()
    .from('wrapped_reactions')
    .select('username, year, views, total_reactions')
    .order('views', { ascending: false })
    .limit(limite)

  if (error) throw new Error(`Erro ao ler o ranking: ${error.message}`)
  return data as ItemRanking[]
}

// Gerados ou atualizados por último (lista da Home).
export async function getRecentes(limite = 6): Promise<ItemRanking[]> {
  'use cache'
  cacheLife('minutes')
  cacheTag('ranking')

  const { data, error } = await supabase()
    .from('wrapped')
    .select('username, year, views')
    .order('updated_at', { ascending: false })
    .limit(limite)

  if (error) throw new Error(`Erro ao ler os recentes: ${error.message}`)
  return (data as Omit<ItemRanking, 'total_reactions'>[]).map((d) => ({ ...d, total_reactions: 0 }))
}

export async function getMaisReagidos(limite = 10): Promise<ItemRanking[]> {
  'use cache'
  cacheLife('minutes')
  cacheTag('ranking')

  const { data, error } = await supabase()
    .from('wrapped_reactions')
    .select('username, year, views, total_reactions')
    .order('total_reactions', { ascending: false })
    .limit(limite)

  if (error) throw new Error(`Erro ao ler o ranking: ${error.message}`)
  return data as ItemRanking[]
}
