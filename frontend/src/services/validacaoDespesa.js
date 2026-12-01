// Funções puras: regras de negócio independentes da interface e do banco.
export function normalizarValor(valor) {
  const texto = String(valor ?? '').trim()
  if (!/^\d{1,10}([,.]\d{1,2})?$/.test(texto)) {
    throw new Error('Informe um valor positivo com até duas casas decimais, sem separador de milhar.')
  }
  const [inteiro, decimal = ''] = texto.replace(',', '.').split('.')
  const centavos = BigInt(inteiro) * 100n + BigInt(decimal.padEnd(2, '0'))
  if (centavos <= 0n) throw new Error('O valor deve ser maior que zero.')
  return `${centavos / 100n}.${String(centavos % 100n).padStart(2, '0')}`
}

function diasNoMes(ano, mes) {
  const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0)
  return [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1]
}

export function dataValida(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data ?? '')) return false
  const [ano, mes, dia] = data.split('-').map(Number)
  return ano >= 1 && mes >= 1 && mes <= 12 && dia >= 1 && dia <= diasNoMes(ano, mes)
}

// Data local: evita mudar o dia quando o horário UTC é diferente do brasileiro.
export function hojeLocal(agora = new Date()) {
  return `${String(agora.getFullYear()).padStart(4, '0')}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`
}

export function intervaloMes(periodo) {
  if (!periodo) return null
  if (!/^\d{4}-\d{2}$/.test(periodo) || !dataValida(`${periodo}-01`)) {
    throw new Error('Informe um mês válido.')
  }
  const [ano, mes] = periodo.split('-').map(Number)
  return { inicio: `${periodo}-01`, fim: `${periodo}-${diasNoMes(ano, mes)}` }
}

export function validarCamposDespesa(formulario) {
  const { id_categoria_despesa, data_despesa } = formulario
  const descricao = (formulario.descricao ?? '').trim()
  if (!id_categoria_despesa) throw new Error('Selecione uma categoria ativa.')
  if (!descricao) throw new Error('Informe a descrição da despesa.')
  if (Array.from(descricao).length > 200) throw new Error('A descrição deve ter até 200 caracteres.')
  if (!dataValida(data_despesa)) throw new Error('Informe uma data válida.')
  return { id_categoria_despesa, descricao, valor: normalizarValor(formulario.valor), data_despesa }
}

export function prepararDespesa(formulario, userId) {
  if (!userId) throw new Error('Sessão inválida. Entre novamente.')
  return { ...validarCamposDespesa(formulario), user_id: userId }
}

// Trabalhar em centavos inteiros evita erros de soma (ex.: 0,1 + 0,2).
export function somarCentavos(despesas) {
  return despesas.reduce((total, d) => total + BigInt(normalizarValor(d.valor).replace('.', '')), 0n)
}
export function formatarCentavos(centavos) {
  const inteiro = (centavos / 100n).toLocaleString('pt-BR')
  return `R$\u00a0${inteiro},${String(centavos % 100n).padStart(2, '0')}`
}
export function formatarValor(valor) {
  return formatarCentavos(BigInt(normalizarValor(valor).replace('.', '')))
}
export function formatarData(data) {
  return dataValida(data) ? data.split('-').reverse().join('/') : 'Data inválida'
}

export function mensagemErroDespesa(error) {
  if (error?.code === '42501' || error?.code === '23503') return 'Operação não permitida. Confira se a categoria pertence à sua conta e está ativa.'
  if (error?.code === 'PGRST116') return 'Registro não encontrado ou sem permissão. Atualize a lista e tente novamente.'
  if (['23514', '22003', '22007', '22008'].includes(error?.code)) return 'Dados inválidos. Confira o valor e a data informados.'
  return 'Não foi possível concluir a operação. Verifique a conexão e tente novamente.'
}
