import { obterSupabase } from './supabase.js'
import { prepararCategoria } from './validacaoCategoria.js'

const campos = 'id_categoria_despesa,user_id,nome,descricao,ativo'

// A chave inclui a conta para não compartilhar cache de dados privados.
export const chaveCategorias = userId => ['categorias', userId]

export async function listarCategorias(userId, signal) {
  if (!userId) throw new Error('Sessão inválida.')
  // O filtro ajuda a consulta; o RLS é a verdadeira proteção dos dados.
  const registros = []
  // Paginar também categorias: o painel não deve perder nomes além do limite da API.
  for (let inicio = 0; ; ) {
    let consulta = obterSupabase().from('categorias_despesas')
      .select(campos, { count: 'exact' }).eq('user_id', userId)
      .order('nome').order('id_categoria_despesa').range(inicio, inicio + 499)
    if (signal) consulta = consulta.abortSignal(signal)
    const { data, error, count } = await consulta
    if (error) throw error
    registros.push(...data)
    inicio += data.length
    if (!data.length || (count !== null && inicio >= count)) return registros
  }
}

export async function cadastrarCategoria(userId, formulario) {
  const registro = prepararCategoria(formulario, userId)
  // Somente INSERT; a matriz de permissões não permite UPDATE ou DELETE.
  const { data, error } = await obterSupabase().from('categorias_despesas')
    .insert(registro).select(campos).single()
  if (error) throw error
  return data
}
