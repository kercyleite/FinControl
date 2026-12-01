import { obterSupabase } from './supabase.js'
import { validarIndicadoresAdmin } from './indicadores.js'

export const chaveIndicadoresAdmin = userId => ['indicadores-admin', userId]

export async function consultarIndicadoresAdmin(userId, signal) {
  if (!userId) throw new Error('Sessão inválida.')
  // RPC: a função SQL verifica is_admin() no servidor e retorna apenas contagens.
  // O identificador é usado no cache, não como autorização enviada à função.
  let consulta = obterSupabase().rpc('indicadores_admin').single()
  if (signal) consulta = consulta.abortSignal(signal)
  const { data, error } = await consulta
  if (error) throw error
  return validarIndicadoresAdmin(data)
}
