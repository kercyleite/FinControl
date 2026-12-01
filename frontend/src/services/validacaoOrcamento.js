import { dataValida, formatarCentavos, normalizarValor } from './validacaoDespesa.js'

export const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

// Funções puras: validar antes da chamada remota, sem substituir as restrições SQL.
export function periodoValido(periodo) {
  return typeof periodo === 'string' && /^\d{4}-\d{2}$/.test(periodo) && dataValida(`${periodo}-01`)
}

export function periodoOrcamento(mes, ano) {
  if (!/^\d{1,2}$/.test(String(mes)) || !/^\d{1,4}$/.test(String(ano))) throw new Error('Informe mês de 1 a 12 e ano de 1 a 9999.')
  // Normalizar zeros à esquerda (inclusive valores vindos do formulário).
  const normalizado = `${String(Number(ano)).padStart(4, '0')}-${String(Number(mes)).padStart(2, '0')}`
  if (!periodoValido(normalizado)) throw new Error('Informe mês de 1 a 12 e ano de 1 a 9999.')
  return normalizado
}

export function validarCamposOrcamento(formulario) {
  const { id_categoria_despesa } = formulario
  if (!id_categoria_despesa) throw new Error('Selecione uma categoria ativa.')
  const periodo = periodoOrcamento(formulario.mes, formulario.ano)
  const [ano, mes] = periodo.split('-').map(Number)
  return { id_categoria_despesa, valor_limite: normalizarValor(formulario.valor_limite), mes, ano }
}

export function prepararOrcamento(formulario, userId) {
  if (!userId) throw new Error('Sessão inválida. Entre novamente.')
  return { ...validarCamposOrcamento(formulario), user_id: userId }
}

// BigInt representa centavos inteiros e evita erros de arredondamento nas somas.
const emCentavos = valor => BigInt(normalizarValor(valor).replace('.', ''))

export function calcularUsoOrcamento(orcamento, despesas) {
  const periodo = periodoOrcamento(orcamento.mes, orcamento.ano)
  const limite = emCentavos(orcamento.valor_limite)
  const gasto = despesas.reduce((total, despesa) => {
    if (despesa.id_categoria_despesa !== orcamento.id_categoria_despesa ||
        despesa.user_id !== orcamento.user_id ||
        !dataValida(despesa.data_despesa) || despesa.data_despesa.slice(0, 7) !== periodo) return total
    return total + emCentavos(despesa.valor)
  }, 0n)
  const saldo = limite - gasto
  // Percentual com uma casa decimal, arredondado por aritmética inteira.
  const decimos = (gasto * 1000n + limite / 2n) / limite
  const percentual = `${(decimos / 10n).toLocaleString('pt-BR')},${decimos % 10n}%`
  const progresso = Number(decimos > 1000n ? 1000n : decimos) / 10
  const estado = saldo < 0n ? 'ultrapassado' : saldo === 0n ? 'atingido' : 'disponivel'
  return { limite, gasto, saldo, percentual, progresso, estado }
}

export function formatarSaldo(centavos) {
  return centavos < 0n ? `−${formatarCentavos(-centavos)}` : formatarCentavos(centavos)
}

export function mensagemErroOrcamento(error) {
  if (error?.code === '23505') return 'Já existe um orçamento para essa categoria, mês e ano.'
  if (['42501', '23503'].includes(error?.code)) return 'Operação não permitida. Confira se a categoria pertence à sua conta e está ativa.'
  if (error?.code === 'PGRST116') return 'Orçamento não encontrado ou sem permissão. Atualize a lista e tente novamente.'
  if (['23514', '22003', '22P02'].includes(error?.code)) return 'Dados inválidos. Confira o limite, mês e ano informados.'
  return 'Não foi possível concluir a operação. Verifique a conexão e tente novamente.'
}
