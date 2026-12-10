import 'server-only'

import { supabase } from './supabase'
import type { ContagemReacoes, ItemRanking, TipoReacao, WrappedData, WrappedRow } from './types'

// Leitura e escrita das tabelas `wrapped` e `reactions`.

// Wrapped mais recente do usuário (o ano é o maior salvo).
export async function getWrapped(usuario: string): Promise<WrappedRow | null> {
  const { data, error } = await supabase()
    .from('wrapped')
    .select('*')
    .eq('username', usuario.toLowerCase())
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

export async function getReactionCounts(wrappedId: string): Promise<ContagemReacoes> {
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

export async function getMaisVistos(limite = 10): Promise<ItemRanking[]> {
  const { data, error } = await supabase()
    .from('wrapped_reactions')
    .select('username, year, views, total_reactions')
    .order('views', { ascending: false })
    .limit(limite)

  if (error) throw new Error(`Erro ao ler o ranking: ${error.message}`)
  return data as ItemRanking[]
}

export async function getMaisReagidos(limite = 10): Promise<ItemRanking[]> {
  const { data, error } = await supabase()
    .from('wrapped_reactions')
    .select('username, year, views, total_reactions')
    .order('total_reactions', { ascending: false })
    .limit(limite)

  if (error) throw new Error(`Erro ao ler o ranking: ${error.message}`)
  return data as ItemRanking[]
}
