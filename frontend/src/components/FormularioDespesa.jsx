import { useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from './Campo.jsx'
import { hojeLocal, validarCamposDespesa } from '../services/validacaoDespesa.js'

// O mesmo componente recebe a despesa atual por props na edição.
// A página usa uma key para reiniciar o state ao trocar de registro.
export default function FormularioDespesa({ despesa, categorias, enviando, pausado, erro, aoSalvar, aoCancelar, limparFeedback }) {
  const [formulario, setFormulario] = useState(() => ({
    id_categoria_despesa: despesa?.id_categoria_despesa ?? '',
    descricao: despesa?.descricao ?? '',
    valor: despesa ? String(despesa.valor).replace('.', ',') : '',
    data_despesa: despesa?.data_despesa ?? hojeLocal(),
  }))
  const [erroLocal, setErroLocal] = useState('')
  const ativas = categorias.filter(c => c.ativo)
  const selecionadaAtiva = ativas.some(c => c.id_categoria_despesa === formulario.id_categoria_despesa)
  const semCategoria = ativas.length === 0

  function alterar(evento) {
    const { name, value } = evento.target
    setFormulario(anterior => ({ ...anterior, [name]: value }))
    setErroLocal('')
    limparFeedback()
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (enviando) return
    limparFeedback()
    setErroLocal('')
    try {
      validarCamposDespesa(formulario)
      if (!selecionadaAtiva) throw new Error('Selecione uma categoria ativa.')
    } catch (error) {
      setErroLocal(error.message)
      return
    }
    try { await aoSalvar(formulario) } catch { /* A página exibe o erro da mutação. */ }
  }

  return <section aria-labelledby="titulo-form-despesa" className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-5 sm:p-6">
    <h2 id="titulo-form-despesa" className="text-xl font-semibold">{despesa ? 'Editar despesa' : 'Nova despesa'}</h2>
    <p className="mt-2 text-sm text-fin-secundario">{despesa ? 'Corrija os dados do lançamento.' : 'Registre um gasto e escolha a categoria correspondente.'}</p>
    {semCategoria && <p className="mt-4 text-sm text-fin-atencao">Você precisa de uma categoria ativa. <Link to="/categorias" className="font-semibold underline">Cadastrar categoria</Link></p>}
    <form onSubmit={enviar} aria-busy={enviando} className="mt-5 space-y-4">
      <div className="space-y-2">
        <label htmlFor="despesa-categoria" className="block text-sm font-semibold">Categoria (obrigatória)</label>
        <select id="despesa-categoria" name="id_categoria_despesa" required value={formulario.id_categoria_despesa} onChange={alterar}
          disabled={enviando || semCategoria} className="min-h-12 w-full rounded-md border border-[#788b82] bg-white px-3 py-2 text-base disabled:bg-[#e6ebe7]">
          <option value="">Selecione</option>
          {formulario.id_categoria_despesa && !selecionadaAtiva && <option value={formulario.id_categoria_despesa} disabled>Categoria inativa ou indisponível</option>}
          {ativas.map(c => <option key={c.id_categoria_despesa} value={c.id_categoria_despesa}>{c.nome}</option>)}
        </select>
      </div>
      <Campo id="despesa-descricao" name="descricao" label="Descrição (obrigatória)" required maxLength={200} value={formulario.descricao} onChange={alterar} disabled={enviando} ajuda="Ex.: Compras de supermercado." />
      <Campo id="despesa-valor" name="valor" label="Valor (R$)" required inputMode="decimal" maxLength={13} value={formulario.valor} onChange={alterar} disabled={enviando} ajuda="Ex.: 185,90. Não use separador de milhar." />
      <Campo id="despesa-data" name="data_despesa" label="Data da despesa" type="date" min="0001-01-01" max="9999-12-31" required value={formulario.data_despesa} onChange={alterar} disabled={enviando} />
      {(erroLocal || erro) && <p role="alert" className="wrap-anywhere text-sm font-medium text-fin-erro">{erroLocal || erro}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={enviando || semCategoria} className="min-h-12 flex-1 rounded-md bg-fin-primaria px-4 py-2 font-semibold text-white hover:bg-[#10523f] disabled:cursor-not-allowed disabled:opacity-70">{pausado ? 'Aguardando conexão…' : enviando ? 'Salvando…' : despesa ? 'Salvar alterações' : 'Cadastrar despesa'}</button>
        {despesa && <button type="button" onClick={aoCancelar} disabled={enviando} className="min-h-12 rounded-md border border-[#788b82] px-4 py-2 font-medium disabled:opacity-60">Cancelar</button>}
      </div>
    </form>
  </section>
}
