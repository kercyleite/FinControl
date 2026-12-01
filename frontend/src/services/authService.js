import { obterSupabase } from './supabase.js'

// Services encapsulam a API: retornam dados ou lançam erros.
export async function entrar({ email, senha }) {
  const { data, error } = await obterSupabase().auth.signInWithPassword({ email, password: senha })
  if (error) throw error
  return data
}

export async function cadastrar({ nome, email, senha }) {
  const { data, error } = await obterSupabase().auth.signUp({
    email, password: senha, options: { data: { nome } },
  })
  if (error) throw error
  return data // O trigger define a role; o cliente não envia essa informação.
}

export async function sair() {
  const { error } = await obterSupabase().auth.signOut({ scope: 'local' })
  if (error) throw error
}

export function observarSessao(callback) {
  const { data: { subscription } } = obterSupabase().auth.onAuthStateChange(callback)
  return () => subscription.unsubscribe()
}
