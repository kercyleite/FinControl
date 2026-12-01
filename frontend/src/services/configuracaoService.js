import { obterSupabase } from './supabase.js'

// Verifica somente a configuração e a criação do cliente, sem consultar dados.
// Este diagnóstico não confirma conexão remota nem autenticação.
export function verificarConfiguracao() {
  obterSupabase()
  return true
}
