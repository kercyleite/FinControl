import test from 'node:test'
import assert from 'node:assert/strict'
import { decidirAcesso } from '../src/routes/decisaoAcesso.js'

const visitante = { sessao: null, perfil: null, carregando: false, erro: null }
const usuario = { ...visitante, sessao: { user: { id: 'a' } }, perfil: { id: 'a', role: 'usuario' } }
const admin = { ...visitante, sessao: { user: { id: 'b' } }, perfil: { id: 'b', role: 'admin' } }
const redirecionar = destino => ({ estado: 'redirecionar', destino })

for (const tipo of ['privada', 'admin', 'usuario', 'inicio']) {
  test(`visitante: ${tipo} exige login`, () => assert.deepEqual(decidirAcesso(visitante, tipo), redirecionar('/login')))
}
test('visitante pode entrar nas páginas públicas', () => assert.deepEqual(decidirAcesso(visitante, 'publica'), { estado: 'liberado' }))
for (const [perfil, destino, tipo] of [[usuario, '/painel', 'usuario'], [admin, '/admin', 'admin']]) {
  test(`${tipo}: início redireciona ao painel correto`, () => assert.deepEqual(decidirAcesso(perfil, 'inicio'), redirecionar(destino)))
  test(`${tipo}: login/cadastro redirecionam ao painel`, () => assert.deepEqual(decidirAcesso(perfil, 'publica'), redirecionar(destino)))
  test(`${tipo}: rota do próprio perfil liberada`, () => assert.deepEqual(decidirAcesso(perfil, tipo), { estado: 'liberado' }))
  test(`${tipo}: rota privada liberada`, () => assert.deepEqual(decidirAcesso(perfil, 'privada'), { estado: 'liberado' }))
}
test('usuário não entra no admin', () => assert.deepEqual(decidirAcesso(usuario, 'admin'), redirecionar('/painel')))
test('admin não entra nas páginas pessoais', () => assert.deepEqual(decidirAcesso(admin, 'usuario'), redirecionar('/admin')))
for (const tipo of ['privada', 'admin', 'usuario', 'inicio', 'publica']) {
  test(`${tipo}: inicialização não redireciona`, () => assert.deepEqual(decidirAcesso({ ...visitante, carregando: true }, tipo), { estado: 'loading' }))
  test(`${tipo}: erro de sessão bloqueia`, () => assert.deepEqual(decidirAcesso({ ...visitante, erro: new Error('Falha') }, tipo), { estado: 'erro' }))
  test(`${tipo}: perfil ausente bloqueia`, () => assert.deepEqual(decidirAcesso({ ...usuario, perfil: null }, tipo), { estado: 'erro' }))
  test(`${tipo}: perfil desconhecido bloqueia`, () => assert.deepEqual(decidirAcesso({ ...usuario, perfil: { id: 'a', role: 'outro' } }, tipo), { estado: 'erro' }))
  test(`${tipo}: perfil de outra conta bloqueia`, () => assert.deepEqual(decidirAcesso({ ...usuario, perfil: admin.perfil }, tipo), { estado: 'erro' }))
}
