import { useState } from 'react'
import Campo from './Campo.jsx'
import MensagemSucesso from './MensagemSucesso.jsx'
import { validarCamposCategoria } from '../services/validacaoCategoria.js'

// Props: o formulário cuida dos campos; a página controla a gravação remota.
export default function FormularioCategoria({ aoCadastrar, enviando, pausado, erro, sucesso, limparFeedback }) {
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [erroLocal, setErroLocal] = useState('')

  async function enviar(evento) {
    evento.preventDefault()
    if (enviando) return
    limparFeedback()
    setErroLocal('')
    try {
      // A mesma validação é aplicada novamente no service.
      validarCamposCategoria({ nome, descricao })
    } catch (error) {
      setErroLocal(error.message)
      return
    }
    try {
      await aoCadastrar({ nome, descricao })
      setNome('')
      setDescricao('')
    } catch {
      // useMutation fornece o erro à página. Preservar campos para nova tentativa.
    }
  }

  return <section aria-labelledby="titulo-nova-categoria" className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-5 sm:p-6">
    <h2 id="titulo-nova-categoria" className="text-xl font-semibold">Nova categoria</h2>
    <p className="mt-2 text-sm leading-relaxed text-fin-secundario">Dê um nome ao tipo de gasto que você quer acompanhar.</p>
    <form onSubmit={enviar} className="mt-6 space-y-4" aria-busy={enviando}>
      <Campo id="categoria-nome" label="Nome (obrigatório)" type="text" required
        value={nome} disabled={enviando} onChange={evento => setNome(evento.target.value)}
        ajuda="Até 80 caracteres. Ex.: Alimentação." />
      <div className="space-y-2">
        <label htmlFor="categoria-descricao" className="block text-sm font-semibold">Descrição (opcional)</label>
        <textarea id="categoria-descricao" rows={3} value={descricao} disabled={enviando}
          onChange={evento => setDescricao(evento.target.value)}
          className="min-h-24 w-full resize-y rounded-md border border-[#788b82] bg-white px-3 py-2 text-base text-fin-texto disabled:bg-[#e6ebe7]" />
      </div>
      {(erroLocal || erro) && <p role="alert" className="wrap-anywhere text-sm font-medium text-fin-erro">{erroLocal || erro}</p>}
      <MensagemSucesso>{sucesso}</MensagemSucesso>
      <button type="submit" disabled={enviando} className="min-h-12 w-full rounded-md bg-fin-primaria px-4 py-2.5 font-semibold text-white hover:bg-[#10523f] disabled:cursor-not-allowed disabled:opacity-70">
        {pausado ? 'Aguardando conexão…' : enviando ? 'Cadastrando…' : 'Cadastrar categoria'}
      </button>
    </form>
  </section>
}
