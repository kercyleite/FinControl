import { obterSupabase } from './supabase.js'
import { intervaloMes, prepararDespesa, validarCamposDespesa } from './validacaoDespesa.js'

const campos = 'id_despesa,id_categoria_despesa,user_id,descricao,valor,data_despesa'
export const chaveDespesas = (userId, periodo, categoria) => ['despesas', userId, periodo, categoria]

export async function listarDespesas(userId, periodo = '', categoria = '', signal) {
  if (!userId) throw new Error('Sessão inválida.')
  const intervalo = intervaloMes(periodo)
  const registros = []
  // Busca em blocos para não confundir o limite padrão da API com o total de despesas.
  const tamanho = 500
  for (let inicio = 0; ; ) {
    let consulta = obterSupabase().from('despesas').select(campos, { count: 'exact' })
      .eq('user_id', userId)
      .order('data_despesa', { ascending: false }).order('id_despesa')
      .range(inicio, inicio + tamanho - 1)
    if (intervalo) consulta = consulta.gte('data_despesa', intervalo.inicio).lte('data_despesa', intervalo.fim)
    if (categoria) consulta = consulta.eq('id_categoria_despesa', categoria)
    if (signal) consulta = consulta.abortSignal(signal)
    const { data, error, count } = await consulta
    if (error) throw error
    registros.push(...data)
    inicio += data.length
    if (!data.length || inicio >= count) return registros
  }
}

export async function cadastrarDespesa(userId, formulario) {
  const { data, error } = await obterSupabase().from('despesas')
    .insert(prepararDespesa(formulario, userId)).select(campos).single()
  if (error) throw error
  return data
}

export async function editarDespesa(userId, id, formulario) {
  if (!userId || !id) throw new Error('Registro ou sessão inválida.')
  // Não aceita mudança de proprietário no formulário. RLS protege no servidor.
  const { data, error } = await obterSupabase().from('despesas')
    .update(validarCamposDespesa(formulario)).eq('user_id', userId).eq('id_despesa', id)
    .select(campos).single()
  if (error) throw error
  return data
}

export async function excluirDespesa(userId, id) {
  if (!userId || !id) throw new Error('Registro ou sessão inválida.')
  // single() evita anunciar sucesso quando nenhuma linha foi excluída.
  const { data, error } = await obterSupabase().from('despesas').delete()
    .eq('user_id', userId).eq('id_despesa', id).select('id_despesa').single()
  if (error) throw error
  return data
}
