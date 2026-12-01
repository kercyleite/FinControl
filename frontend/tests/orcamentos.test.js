import test from 'node:test'
import assert from 'node:assert/strict'
import { calcularUsoOrcamento, formatarSaldo, mensagemErroOrcamento, periodoOrcamento, periodoValido, prepararOrcamento, validarCamposOrcamento } from '../src/services/validacaoOrcamento.js'

const base = { id_categoria_despesa: 'cat-a', valor_limite: '600,00', mes: '12', ano: '2026' }
const orcamento = prepararOrcamento(base, 'usuario-a')
const despesa = (valor, outros = {}) => ({ user_id: 'usuario-a', id_categoria_despesa: 'cat-a', data_despesa: '2026-12-01', valor, ...outros })

test('normaliza formulário e ignora proprietário enviado pelo cliente', () => assert.deepEqual(prepararOrcamento({ ...base, user_id: 'outro' }, 'usuario-a'), { id_categoria_despesa: 'cat-a', valor_limite: '600.00', mes: 12, ano: 2026, user_id: 'usuario-a' }))
test('edição não recebe proprietário ou ID', () => assert.deepEqual(validarCamposOrcamento({ ...base, id_orcamento: 'x', user_id: 'outro' }), { id_categoria_despesa: 'cat-a', valor_limite: '600.00', mes: 12, ano: 2026 }))
test('sessão ausente', () => assert.throws(() => prepararOrcamento(base, ''), /Sessão/))
test('categoria obrigatória', () => assert.throws(() => validarCamposOrcamento({ ...base, id_categoria_despesa: '' }), /categoria/))
for (const mes of [0, 13, -1, '1.5', '', '1e1']) test(`rejeita mês ${JSON.stringify(mes)}`, () => assert.throws(() => periodoOrcamento(mes, 2026)))
for (const ano of [0, 10000, -1, '2.5', '', '2e3']) test(`rejeita ano ${JSON.stringify(ano)}`, () => assert.throws(() => periodoOrcamento(1, ano)))
for (const valor_limite of ['0', '-1', '1,999', '1.000,00', '10000000000', 'abc', '']) test(`rejeita limite ${JSON.stringify(valor_limite)}`, () => assert.throws(() => validarCamposOrcamento({ ...base, valor_limite })))
test('aceita menor limite', () => assert.equal(validarCamposOrcamento({ ...base, valor_limite: '0,01' }).valor_limite, '0.01'))
test('aceita maior limite', () => assert.equal(validarCamposOrcamento({ ...base, valor_limite: '9999999999,99' }).valor_limite, '9999999999.99'))
test('normaliza mês e ano mínimo', () => assert.equal(periodoOrcamento('01', '0001'), '0001-01'))
test('aceita período máximo', () => assert.equal(periodoOrcamento(12, 9999), '9999-12'))
for (const p of ['', '2026-13', '0000-01', '2026-1', null]) test(`período inválido ${JSON.stringify(p)}`, () => assert.equal(periodoValido(p), false))
test('sem despesas: gasto zero e limite disponível', () => assert.deepEqual(calcularUsoOrcamento(orcamento, []), { limite: 60000n, gasto: 0n, saldo: 60000n, percentual: '0,0%', progresso: 0, estado: 'disponivel' }))
test('soma somente conta, categoria e período correspondentes', () => {
  const uso = calcularUsoOrcamento(orcamento, [despesa('200.00'), despesa('50.00', { data_despesa: '2026-12-31' }), despesa('999', { user_id: 'outro' }), despesa('999', { id_categoria_despesa: 'cat-b' }), despesa('999', { data_despesa: '2025-12-01' }), despesa('999', { data_despesa: '2026-11-30' }), despesa('999', { data_despesa: '2026-12-99' })])
  assert.equal(uso.gasto, 25000n); assert.equal(uso.saldo, 35000n); assert.equal(uso.percentual, '41,7%')
})
test('centavos exatos: 0,10 + 0,20', () => assert.equal(calcularUsoOrcamento(orcamento, [despesa('0.10'), despesa('0.20')]).gasto, 30n))
test('limite atingido', () => { const uso = calcularUsoOrcamento(orcamento, [despesa(600)]); assert.equal(uso.estado, 'atingido'); assert.equal(uso.saldo, 0n); assert.equal(uso.percentual, '100,0%') })
test('limite ultrapassado e barra limitada a 100', () => { const uso = calcularUsoOrcamento(orcamento, [despesa('650')]); assert.equal(uso.estado, 'ultrapassado'); assert.equal(uso.saldo, -5000n); assert.equal(uso.percentual, '108,3%'); assert.equal(uso.progresso, 100) })
test('um centavo acima mantém estado ultrapassado mesmo com percentual arredondado', () => assert.equal(calcularUsoOrcamento(orcamento, [despesa('600.01')]).estado, 'ultrapassado'))
test('saldo negativo formatado corretamente', () => assert.equal(formatarSaldo(-50n), '−R$\u00a00,50'))
test('saldo positivo formatado corretamente', () => assert.equal(formatarSaldo(123456n), 'R$\u00a01.234,56'))
test('duplicidade recebe mensagem específica', () => assert.match(mensagemErroOrcamento({ code: '23505' }), /Já existe/))
test('categoria alheia recebe mensagem de autorização', () => assert.match(mensagemErroOrcamento({ code: '23503' }), /não permitida/))
test('zero linhas alteradas recebe mensagem específica', () => assert.match(mensagemErroOrcamento({ code: 'PGRST116' }), /não encontrado/))
test('erro genérico não expõe detalhes do banco', () => assert.doesNotMatch(mensagemErroOrcamento({ message: 'secret' }), /secret/))
