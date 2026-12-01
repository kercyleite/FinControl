import { createClient } from '@supabase/supabase-js'

// Variáveis VITE_ ficam disponíveis no navegador: use apenas a chave pública.
const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const chave = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()

function validarConfiguracao() {
  if (!url || !chave) return 'Preencha as duas variáveis no arquivo frontend/.env.'

  try {
    const endereco = new URL(url)
    if (endereco.protocol !== 'https:' || endereco.pathname !== '/' ||
        endereco.search || endereco.hash || endereco.username || endereco.password) {
      return 'Informe a URL HTTPS do projeto Supabase, sem caminhos adicionais.'
    }
  } catch {
    return 'A URL do projeto Supabase é inválida.'
  }

  if (!chave.startsWith('sb_publishable_') || chave.length <= 'sb_publishable_'.length) {
    return 'Use a Publishable key do Supabase (sb_publishable_...).'
  }
  return null
}

export const erroConfiguracao = validarConfiguracao()
let cliente

// Um único cliente compartilhado pelos services. Inicialização sob demanda.
// Nenhuma página ou componente precisa importar o cliente diretamente.
export function obterSupabase() {
  if (erroConfiguracao) throw new Error(erroConfiguracao)
  if (!cliente) cliente = createClient(url, chave)
  return cliente
}
