import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizarValor, dataValida, hojeLocal, intervaloMes, validarCamposDespesa, prepararDespesa, somarCentavos, formatarCentavos, formatarValor, formatarData, mensagemErroDespesa } from '../src/services/validacaoDespesa.js'

const base = { id_categoria_despesa: 'categoria-a', descricao: ' Mercado ', valor: '185,90', data_despesa: '2026-12-01' }

test('aceita centavos com vírgula', () => assert.equal(normalizarValor('185,90'), '185.90'))
test('aceita ponto decimal', () => assert.equal(normalizarValor('185.9'), '185.90'))
test('aceita valor inteiro', () => assert.equal(normalizarValor('20'), '20.00'))
test('aceita valor mínimo', () => assert.equal(normalizarValor('0,01'), '0.01'))
test('aceita limite de numeric(12,2)', () => assert.equal(normalizarValor('9999999999.99'), '9999999999.99'))
for (const valor of ['', '0', '0,00', '-5', '1,234', '1.234,56', '1e3', '10000000000', 'NaN', 'Infinity']) {
  test(`rejeita valor inválido: ${valor || '(vazio)'}`, () => assert.throws(() => normalizarValor(valor)))
}
test('aceita ano bissexto', () => assert.equal(dataValida('2024-02-29'), true))
test('rejeita fevereiro inválido', () => assert.equal(dataValida('2026-02-29'), false))
test('rejeita dia 31 de abril', () => assert.equal(dataValida('2026-04-31'), false))
test('rejeita ano zero', () => assert.equal(dataValida('0000-01-01'), false))
test('rejeita mês 13', () => assert.equal(dataValida('2026-13-01'), false))
test('rejeita data vazia', () => assert.equal(dataValida(''), false))
test('aceita data futura', () => assert.equal(dataValida('2099-12-31'), true))
test('data local não depende de UTC', () => assert.equal(hojeLocal(new Date(2026, 11, 1, 23, 55)), '2026-12-01'))
test('intervalo de fevereiro bissexto', () => assert.deepEqual(intervaloMes('2024-02'), { inicio: '2024-02-01', fim: '2024-02-29' }))
test('intervalo de dezembro', () => assert.deepEqual(intervaloMes('2026-12'), { inicio: '2026-12-01', fim: '2026-12-31' }))
test('sem filtro mensal', () => assert.equal(intervaloMes(''), null))
test('rejeita filtro inválido', () => assert.throws(() => intervaloMes('2026-13')))
test('prepara campos sem permitir propriedade extra', () => assert.deepEqual(validarCamposDespesa({ ...base, user_id: 'outro' }), { ...base, descricao: 'Mercado', valor: '185.90' }))
test('usa identidade fornecida pelo contexto', () => assert.equal(prepararDespesa({ ...base, user_id: 'outro' }, 'meu-id').user_id, 'meu-id'))
test('rejeita sessão ausente', () => assert.throws(() => prepararDespesa(base, '')))
test('rejeita categoria ausente', () => assert.throws(() => validarCamposDespesa({ ...base, id_categoria_despesa: '' })))
test('rejeita descrição em branco', () => assert.throws(() => validarCamposDespesa({ ...base, descricao: '  ' })))
test('rejeita descrição longa', () => assert.throws(() => validarCamposDespesa({ ...base, descricao: 'a'.repeat(201) })))
test('aceita descrição de 200 caracteres', () => assert.equal(validarCamposDespesa({ ...base, descricao: 'a'.repeat(200) }).descricao.length, 200))
test('soma em centavos sem imprecisão', () => assert.equal(somarCentavos([{ valor: 0.1 }, { valor: '0.20' }]), 30n))
test('total vazio é zero', () => assert.equal(somarCentavos([]), 0n))
test('formata valor em reais', () => assert.equal(formatarValor('1234.5'), 'R$\u00a01.234,50'))
test('formata total zero', () => assert.equal(formatarCentavos(0n), 'R$\u00a00,00'))
test('formata data brasileira', () => assert.equal(formatarData('2026-12-01'), '01/12/2026'))
test('trata RLS e registro não encontrado', () => { assert.match(mensagemErroDespesa({ code: '42501' }), /não permitida/); assert.match(mensagemErroDespesa({ code: 'PGRST116' }), /não encontrado/) })
