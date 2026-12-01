import { useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from './Campo.jsx'
import { meses, validarCamposOrcamento } from '../services/validacaoOrcamento.js'

// Props: um único formulário para criar e editar. State controla os campos.
export default function FormularioOrcamento({ orcamento, periodoInicial, categorias, enviando, pausado, erro, aoSalvar, aoCancelar, limparFeedback }) {
  const [anoInicial, mesInicial] = periodoInicial.split('-').map(Number)
  const [formulario, setFormulario] = useState(() => ({
    id_categoria_despesa: orcamento?.id_categoria_despesa ?? '',
    valor_limite: orcamento ? String(orcamento.valor_limite).replace('.', ',') : '',
    mes: String(orcamento?.mes ?? mesInicial),
    ano: String(orcamento?.ano ?? anoInicial),
  }))
  const [erroLocal, setErroLocal] = useState('')
  const ativas = categorias.filter(c => c.ativo)
  const selecionadaAtiva = ativas.some(c => c.id_categoria_despesa === formulario.id_categoria_despesa)

  function alterar(evento) {
    const { name, value } = evento.target
    setFormulario(anterior => ({ ...anterior, [name]: value }))
    setErroLocal(''); limparFeedback()
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (enviando) return
    limparFeedback(); setErroLocal('')
    try {
      validarCamposOrcamento(formulario)
      if (!selecionadaAtiva) throw new Error('Selecione uma categoria ativa.')
    } catch (error) { setErroLocal(error.message); return }
    try { await aoSalvar(formulario) } catch { /* A página exibe o erro da mutação. */ }
  }

  return <section aria-labelledby="titulo-form-orcamento" className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-5 sm:p-6">
    <h2 id="titulo-form-orcamento" className="text-xl font-semibold">{orcamento ? 'Editar orçamento' : 'Novo orçamento'}</h2>
    <p className="mt-2 text-sm text-fin-secundario">Defina um limite de gastos para uma categoria em determinado mês.</p>
    {!ativas.length && <p className="mt-4 text-sm text-fin-atencao">Você precisa de uma categoria ativa. <Link to="/categorias" className="font-semibold underline">Cadastrar categoria</Link></p>}
    <form onSubmit={enviar} aria-busy={enviando} className="mt-5 space-y-4">
      <div className="space-y-2">
        <label htmlFor="orcamento-categoria" className="block text-sm font-semibold">Categoria (obrigatória)</label>
        <select id="orcamento-categoria" name="id_categoria_despesa" required value={formulario.id_categoria_despesa} onChange={alterar} disabled={enviando || !ativas.length} className="min-h-12 w-full rounded-md border border-[#788b82] bg-white px-3 py-2 disabled:bg-[#e6ebe7]">
          <option value="">Selecione</option>
          {formulario.id_categoria_despesa && !selecionadaAtiva && <option value={formulario.id_categoria_despesa} disabled>Categoria inativa ou indisponível</option>}
          {ativas.map(c => <option key={c.id_categoria_despesa} value={c.id_categoria_despesa}>{c.nome}</option>)}
        </select>
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <label htmlFor="orcamento-mes" className="block text-sm font-semibold">Mês</label>
          <select id="orcamento-mes" name="mes" required value={formulario.mes} onChange={alterar} disabled={enviando} className="min-h-12 w-full rounded-md border border-[#788b82] bg-white px-3 py-2 disabled:bg-[#e6ebe7]">
            {meses.map((nome, i) => <option key={nome} value={i + 1}>{nome}</option>)}
          </select>
        </div>
        <div className="min-w-0"><Campo id="orcamento-ano" name="ano" label="Ano" type="number" min={1} max={9999} step={1} required value={formulario.ano} onChange={alterar} disabled={enviando} /></div>
      </div>
      <Campo id="orcamento-limite" name="valor_limite" label="Limite mensal (R$)" required inputMode="decimal" maxLength={13} value={formulario.valor_limite} onChange={alterar} disabled={enviando} ajuda="Ex.: 600,00. Não use separador de milhar." />
      {(erroLocal || erro) && <p role="alert" className="wrap-anywhere text-sm font-medium text-fin-erro">{erroLocal || erro}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={enviando || !ativas.length} className="min-h-12 flex-1 rounded-md bg-fin-primaria px-4 py-2 font-semibold text-white hover:bg-[#10523f] disabled:cursor-not-allowed disabled:opacity-70">{pausado ? 'Aguardando conexão…' : enviando ? 'Salvando…' : orcamento ? 'Salvar alterações' : 'Cadastrar orçamento'}</button>
        {orcamento && <button type="button" onClick={aoCancelar} disabled={enviando} className="min-h-12 rounded-md border border-[#788b82] px-4 py-2 font-medium disabled:opacity-60">Cancelar</button>}
      </div>
    </form>
  </section>
}
