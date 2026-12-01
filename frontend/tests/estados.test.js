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
