import { obterSupabase } from './supabase.js'

export async function consultarPerfil(id, signal) {
  // O filtro facilita a consulta. A RLS é quem impede ler o perfil alheio.
  let consulta = obterSupabase().from('profiles').select('id,nome,role').eq('id', id)
  if (signal) consulta = consulta.abortSignal(signal)
  const { data, error } = await consulta.maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Perfil não encontrado. Confira o trigger de cadastro no Supabase.')
  if (!['admin', 'usuario'].includes(data.role)) throw new Error('Perfil de acesso inválido.')
  return data
}
