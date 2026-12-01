import { obterSupabase } from './supabase.js'
import { periodoValido, prepararOrcamento, validarCamposOrcamento } from './validacaoOrcamento.js'

const campos = 'id_orcamento,user_id,id_categoria_despesa,valor_limite,mes,ano'
export const chaveOrcamentos = (userId, periodo) => ['orcamentos', userId, periodo]

export async function listarOrcamentos(userId, periodo, signal) {
  if (!userId || !periodoValido(periodo)) throw new Error('Sessão ou período inválido.')
  const [ano, mes] = periodo.split('-').map(Number)
  const registros = []
  // Consultar em blocos para não truncar resultados pelo limite padrão da API.
  for (let inicio = 0; ; ) {
    let consulta = obterSupabase().from('orcamentos').select(campos, { count: 'exact' })
      .eq('user_id', userId).eq('mes', mes).eq('ano', ano)
      .order('id_orcamento').range(inicio, inicio + 499)
    if (signal) consulta = consulta.abortSignal(signal)
    const { data, error, count } = await consulta
    if (error) throw error
    registros.push(...data)
    inicio += data.length
    if (!data.length || (count !== null && inicio >= count)) return registros
  }
}

export async function cadastrarOrcamento(userId, formulario) {
  const { data, error } = await obterSupabase().from('orcamentos')
    .insert(prepararOrcamento(formulario, userId)).select(campos).single()
  if (error) throw error
  return data
}

export async function editarOrcamento(userId, id, formulario) {
  if (!userId || !id) throw new Error('Registro ou sessão inválida.')
  // Não permitir trocar o proprietário. RLS e FK composta validam no servidor.
  const { data, error } = await obterSupabase().from('orcamentos')
    .update(validarCamposOrcamento(formulario)).eq('user_id', userId).eq('id_orcamento', id)
    .select(campos).single()
  if (error) throw error
  return data
}

export async function excluirOrcamento(userId, id) {
  if (!userId || !id) throw new Error('Registro ou sessão inválida.')
  const { data, error } = await obterSupabase().from('orcamentos').delete()
    .eq('user_id', userId).eq('id_orcamento', id).select('id_orcamento').single()
  if (error) throw error
  return data
}
