import 'server-only'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Cliente do Supabase só para o servidor, com a chave secreta.
// Não usa cookies nem sessão de usuário: por isso pode ser chamado dentro de
// funções com 'use cache' (onde cookies() e headers() são proibidos).

let cliente: SupabaseClient | null = null

export function supabase(): SupabaseClient {
  if (cliente) return cliente

  // Aceita a URL copiada com /rest/v1/ no fim: o cliente quer só o domínio.
  const url = process.env.SUPABASE_URL?.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '')
  const chave = process.env.SUPABASE_SECRET_KEY?.trim()
  if (!url || !chave) {
    throw new Error('Defina SUPABASE_URL e SUPABASE_SECRET_KEY no .env.local')
  }

  cliente = createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return cliente
}
