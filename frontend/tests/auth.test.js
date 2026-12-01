import { test } from 'node:test'
import assert from 'node:assert/strict'
import { erroCadastro, erroEmailCadastro, MINIMO_SENHA, requisitosSenha, senhaAtendeRequisitos } from '../src/services/validacaoAuth.js'
import { mensagemAuth } from '../src/services/mensagensAuth.js'

// Dados artificiais de teste; não são credenciais reais.
const base = { nome: 'Pessoa Teste', email: 'teste+fincontrol@gmail.com', senha: 'aA1!bc' }
const senhas = [
  ['mínimo configurado', 'aA1!bc', true],
  ['longa válida', 'Abcdef12!xyz', true],
  ['curta', 'aA1!', false],
  ['sem maiúscula', 'abc123!', false],
  ['sem minúscula', 'ABC123!', false],
  ['sem número', 'Abcdef!', false],
  ['sem símbolo', 'Abc1234', false],
  ['espaço não é símbolo', 'Abc123 ', false],
  ['emoji não é símbolo aceito', 'Abc123😀', false],
  ['acentuação não substitui maiúscula ASCII', 'áÉbc123!', false],
  ['barra invertida aceita', 'Abc12\\', true],
  ['vazia', '', false],
  ['ausente', undefined, false],
]
for (const [nome, senha, esperado] of senhas) test(`senha: ${nome}`, () => assert.equal(senhaAtendeRequisitos(senha), esperado))
test('checklist possui cinco requisitos e mínimo 6', () => {
  assert.equal(MINIMO_SENHA, 6)
  assert.equal(requisitosSenha('').length, 5)
  assert.equal(requisitosSenha('Abc123').find(x => x.id === 'simbolo').atendido, false)
})
for (const email of ['usuario3@example.com', 'x@EXAMPLE.NET', 'x@sub.example.org', 'x@site.test', 'x@site.invalid', 'x@localhost', 'x@site.example', '', 'x@@gmail.com', 'x gmail.com']) {
  test(`e-mail rejeitado: ${email || 'vazio'}`, () => assert.ok(erroEmailCadastro(email)))
}
for (const email of ['teste+fincontrol@gmail.com', '  teste@gmail.com  ', 'pessoa@notexample.com']) {
  test(`e-mail não bloqueado: ${email}`, () => assert.equal(erroEmailCadastro(email), ''))
}
test('cadastro válido não retorna erro local', () => assert.equal(erroCadastro(base), ''))
test('nome vazio é rejeitado', () => assert.match(erroCadastro({...base, nome:'  '}), /nome/))
test('nome longo é rejeitado', () => assert.match(erroCadastro({...base, nome:'a'.repeat(101)}), /nome/))
test('cadastro rejeita domínio de exemplo', () => assert.match(erroCadastro({...base, email:'x@example.com'}), /e-mail/))
test('cadastro rejeita senha sem símbolo', () => assert.match(erroCadastro({...base, senha:'Abc1234'}), /senha/))
const erros = [
  ['email_address_invalid', /endereço de e-mail.*rejeitado/],
  ['email_address_not_authorized', /não está autorizado/],
  ['weak_password', /senha.*requisitos/],
  ['over_email_send_rate_limit', /envio de e-mails/],
  ['over_request_rate_limit', /solicitações/],
  ['invalid_credentials', /incorretos/],
  ['email_not_confirmed', /não foi confirmado/],
  ['user_already_exists', /tente entrar/],
  ['email_exists', /tente entrar/],
  ['signup_disabled', /desativado/],
  ['email_provider_disabled', /desativado/],
]
for (const [code, esperado] of erros) test(`mensagem Auth: ${code}`, () => assert.match(mensagemAuth({code, message:'detalhe privado'}), esperado))
test('429 sem código tem mensagem genérica de limite', () => assert.match(mensagemAuth({status:429}), /Limite temporário/))
test('erro de rede', () => assert.match(mensagemAuth(new Error('Failed to fetch')), /internet/))
test('erro desconhecido não expõe detalhes internos', () => assert.doesNotMatch(mensagemAuth({code:'unexpected_failure', message:'token privado'}), /token privado/))
test('erro indefinido não lança exceção', () => assert.match(mensagemAuth(), /Não foi possível/))
