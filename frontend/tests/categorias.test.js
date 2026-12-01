import test from 'node:test'
import assert from 'node:assert/strict'
import { validarCamposCategoria, prepararCategoria, mensagemErroCategoria } from '../src/services/validacaoCategoria.js'

const exemplo = { nome: 'Alimentação', descricao: '' }
test('normaliza espaços externos sem alterar maiúsculas', () => {
  assert.deepEqual(validarCamposCategoria({ nome: '  Alimentação  ', descricao: '  Mercado  ' }), { nome: 'Alimentação', descricao: 'Mercado' })
})
test('descrição vazia vira null', () => {
  assert.equal(validarCamposCategoria({ nome: 'Lazer', descricao: '  ' }).descricao, null)
})
test('rejeita nome vazio', () => assert.throws(() => validarCamposCategoria({ ...exemplo, nome: '' }), /Informe o nome/))
test('rejeita nome só com espaços', () => assert.throws(() => validarCamposCategoria({ ...exemplo, nome: '   ' }), /Informe o nome/))
test('aceita 80 caracteres', () => assert.equal(validarCamposCategoria({ ...exemplo, nome: 'a'.repeat(80) }).nome.length, 80))
test('rejeita 81 caracteres', () => assert.throws(() => validarCamposCategoria({ ...exemplo, nome: 'a'.repeat(81) }), /80 caracteres/))
test('aceita letras acentuadas e preserva caixa', () => assert.equal(validarCamposCategoria(exemplo).nome, 'Alimentação'))
test('payload inclui dono da sessão e ativo verdadeiro, ignora campos extras', () => {
  assert.deepEqual(prepararCategoria({ ...exemplo, user_id: 'outro', ativo: false }, 'conta-a'), { user_id: 'conta-a', nome: 'Alimentação', descricao: null, ativo: true })
})
test('rejeita cadastro sem identidade', () => assert.throws(() => prepararCategoria(exemplo, null), /Sessão inválida/))
test('traduz violação UNIQUE', () => assert.match(mensagemErroCategoria({ code: '23505' }), /já possui/))
test('traduz falta de permissão', () => assert.match(mensagemErroCategoria({ code: '42501' }), /permissão/))
test('erro genérico não exibe detalhes internos', () => assert.equal(mensagemErroCategoria({ message: 'detalhe privado' }).includes('detalhe privado'), false))
