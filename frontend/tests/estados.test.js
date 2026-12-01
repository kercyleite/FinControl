import test from 'node:test'
import assert from 'node:assert/strict'
import { estadoDaConsulta } from '../src/components/estadoConsulta.js'

const sucesso = { isPending: false, isError: false }
test('consulta pendente exibe loading, mesmo sem dados', () => assert.equal(estadoDaConsulta({ isPending: true }, true), 'loading'))
test('erro não vira vazio', () => assert.equal(estadoDaConsulta({ isPending: false, isError: true }, true), 'erro'))
test('lista vazia exibe orientação', () => assert.equal(estadoDaConsulta(sucesso, true), 'vazio'))
test('consulta bem-sucedida exibe conteúdo', () => assert.equal(estadoDaConsulta(sucesso), 'sucesso'))
test('indicador igual a zero é sucesso', () => assert.equal(estadoDaConsulta({ ...sucesso, data: 0 }), 'sucesso'))
test('atualização em segundo plano preserva conteúdo', () => assert.equal(estadoDaConsulta({ ...sucesso, isFetching: true }), 'sucesso'))

test('consulta pausada sem dados mostra espera de conexão', () => assert.equal(estadoDaConsulta({ isPending: true, isPaused: true }, true), 'pausado'))
test('consulta pausada com dados mantém conteúdo', () => assert.equal(estadoDaConsulta({ ...sucesso, isPaused: true }), 'sucesso'))
test('erro tem prioridade sobre pausa', () => assert.equal(estadoDaConsulta({ isPending: true, isPaused: true, isError: true }), 'erro'))
