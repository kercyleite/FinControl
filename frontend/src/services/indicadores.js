import { estadoDaConsulta } from '../components/estadoConsulta.js'
import { somarCentavos } from './validacaoDespesa.js'
import { calcularUsoOrcamento, periodoValido } from './validacaoOrcamento.js'

// Função pura: calcula os indicadores sem modificar os registros recebidos.
export function resumirMes({ userId, periodo, categorias, despesas, orcamentos }) {
  if (!userId || !periodoValido(periodo)) throw new Error('Sessão ou período inválido.')
  const [ano, mes] = periodo.split('-').map(Number)
  const gastos = despesas.filter(d => d.user_id === userId && d.data_despesa.slice(0, 7) === periodo)
  const limites = orcamentos.filter(o => o.user_id === userId && Number(o.mes) === mes && Number(o.ano) === ano)
  const nomes = new Map(categorias.filter(c => c.user_id === userId).map(c => [c.id_categoria_despesa, c.nome]))
  const porCategoria = new Map()
  for (const d of gastos) {
    const id = d.id_categoria_despesa
    porCategoria.set(id, (porCategoria.get(id) ?? 0n) + somarCentavos([d]))
  }
  const totalDespesas = [...porCategoria.values()].reduce((a, b) => a + b, 0n)
  const acompanhamentos = limites.map(o => ({ id: o.id_orcamento, categoria: o.id_categoria_despesa, nome: nomes.get(o.id_categoria_despesa) ?? 'Categoria não disponível', uso: calcularUsoOrcamento(o, gastos) }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const totalLimites = acompanhamentos.reduce((t, a) => t + a.uso.limite, 0n)
  const gastoComLimite = acompanhamentos.reduce((t, a) => t + a.uso.gasto, 0n)
  const gastoSemLimite = totalDespesas - gastoComLimite
  const idsComLimite = new Set(acompanhamentos.map(a => a.categoria))
  const distribuicao = [...porCategoria].map(([id, valor]) => ({ id, nome: nomes.get(id) ?? 'Categoria não disponível', valor, comLimite: idsComLimite.has(id), percentual: percentualBarra(valor, totalDespesas) }))
    .sort((a, b) => a.valor === b.valor ? a.nome.localeCompare(b.nome, 'pt-BR') : a.valor > b.valor ? -1 : 1)
  return { totalDespesas, totalLimites, gastoComLimite, gastoSemLimite, saldo: limites.length ? totalLimites - gastoComLimite : null, distribuicao, acompanhamentos, ultrapassados: acompanhamentos.filter(a => a.uso.estado === 'ultrapassado').length, quantidadeDespesas: gastos.length }
}

// Percentual visual em décimos, sem conversão prematura dos valores monetários.
export function percentualBarra(valor, total) {
  if (total === 0n) return 0
  return Number((valor * 1000n + total / 2n) / total) / 10
}

// A RPC retorna uma linha com três contagens. Zero é um resultado válido.
export function validarIndicadoresAdmin(dados) {
  if (!dados || typeof dados !== 'object') throw new Error('Resposta administrativa inválida.')
  const resultado = {}
  for (const campo of ['total_usuarios', 'total_despesas', 'total_orcamentos']) {
    const valor = dados[campo]
    if (!(typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 0) && !(typeof valor === 'string' && /^\d+$/.test(valor))) throw new Error('Contagem administrativa inválida.')
    resultado[campo] = BigInt(valor)
  }
  return resultado
}

export function estadoPainel(consultas, vazio = false) {
  return estadoDaConsulta({
    isError: consultas.some(q => q.isError),
    isPending: consultas.some(q => q.isPending),
    isPaused: consultas.some(q => q.isPending && q.isPaused),
  }, vazio)
}
