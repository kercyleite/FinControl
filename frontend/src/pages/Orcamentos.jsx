import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext.jsx'
import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import EstadoDados from '../components/EstadoDados.jsx'
import MensagemSucesso from '../components/MensagemSucesso.jsx'
import FormularioOrcamento from '../components/FormularioOrcamento.jsx'
import ListaOrcamentos from '../components/ListaOrcamentos.jsx'
import { estadoDaConsulta } from '../components/estadoConsulta.js'
import { chaveCategorias, listarCategorias } from '../services/categoriaService.js'
import { chaveDespesas, listarDespesas } from '../services/despesaService.js'
import { chaveOrcamentos, listarOrcamentos, cadastrarOrcamento, editarOrcamento, excluirOrcamento } from '../services/orcamentoService.js'
import { hojeLocal } from '../services/validacaoDespesa.js'
import { mensagemErroOrcamento, periodoOrcamento, periodoValido } from '../services/validacaoOrcamento.js'

function GestaoOrcamentos({ userId }) {
  const queryClient = useQueryClient()
  const [periodo, setPeriodo] = useState(() => hojeLocal().slice(0, 7))
  const [editando, setEditando] = useState(null)
  const [versaoForm, setVersaoForm] = useState(0)
  const [sucesso, setSucesso] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')
  const areaForm = useRef(null)
  const periodoOk = periodoValido(periodo)

  // useQuery: reutiliza as chaves e os services de categorias e despesas.
  const consultaCategorias = useQuery({ queryKey: chaveCategorias(userId), queryFn: ({ signal }) => listarCategorias(userId, signal) })
  const consulta = useQuery({ queryKey: chaveOrcamentos(userId, periodo), queryFn: ({ signal }) => listarOrcamentos(userId, periodo, signal), enabled: periodoOk })
  const consultaDespesas = useQuery({ queryKey: chaveDespesas(userId, periodo, ''), queryFn: ({ signal }) => listarDespesas(userId, periodo, '', signal), enabled: periodoOk })
  const categorias = consultaCategorias.data ?? []
  const orcamentos = consulta.data ?? []
  const despesas = consultaDespesas.data ?? []
  // Não exibir saldo zero se uma das fontes falhar. O gasto precisa ser real.
  const consultas = [consultaCategorias, consulta, consultaDespesas]
  const houveErro = consultas.some(q => q.isError)
  const estado = estadoDaConsulta({
    isPending: !houveErro && consultas.some(q => q.isPending),
    isError: houveErro,
  }, orcamentos.length === 0)

  function tentarNovamente() {
    for (const q of [consultaCategorias, consulta, consultaDespesas]) if (q.isError) q.refetch()
  }

  // useMutation: alterações invalidam todos os períodos da conta, inclusive ao mudar mês.
  const salvar = useMutation({
    mutationFn: ({ id, formulario }) => id ? editarOrcamento(userId, id, formulario) : cadastrarOrcamento(userId, formulario),
    onSuccess: async (registro, { id }) => {
      setPeriodo(periodoOrcamento(registro.mes, registro.ano))
      setEditando(null); setVersaoForm(v => v + 1)
      setSucesso(id ? 'Orçamento atualizado com sucesso!' : 'Orçamento cadastrado com sucesso!')
      await queryClient.invalidateQueries({ queryKey: ['orcamentos', userId] })
    },
  })
  const excluir = useMutation({
    mutationFn: id => excluirOrcamento(userId, id),
    onSuccess: async (_data, id) => {
      if (editando?.id_orcamento === id) { setEditando(null); setVersaoForm(v => v + 1) }
      salvar.reset(); setSucesso('Orçamento excluído com sucesso! As despesas foram preservadas.')
      await queryClient.invalidateQueries({ queryKey: ['orcamentos', userId] })
    },
    onError: error => setErroExclusao(mensagemErroOrcamento(error)),
  })
  const ocupado = salvar.isPending || excluir.isPending

  function editar(orcamento) {
    if (ocupado) return
    salvar.reset(); setSucesso(''); setErroExclusao('')
    setEditando(orcamento); setVersaoForm(v => v + 1)
    areaForm.current?.focus()
  }
  function cancelar() {
    salvar.reset(); setEditando(null); setVersaoForm(v => v + 1)
  }
  function confirmarExclusao(orcamento) {
    const nome = categorias.find(c => c.id_categoria_despesa === orcamento.id_categoria_despesa)?.nome ?? 'selecionada'
    if (ocupado || !window.confirm(`Excluir o orçamento da categoria ${nome}? As despesas não serão apagadas. Esta ação não pode ser desfeita.`)) return
    setSucesso(''); setErroExclusao('')
    excluir.mutate(orcamento.id_orcamento)
  }

  return <div className="space-y-6">
    <CabecalhoPagina titulo="Orçamentos" descricao="Planeje limites mensais por categoria e acompanhe quanto já gastou." />
    <MensagemSucesso>{sucesso}</MensagemSucesso>
    <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
      <div ref={areaForm} tabIndex={-1} aria-label="Formulário de orçamentos" className="min-w-0">
        <EstadoDados estado={estadoDaConsulta(consultaCategorias)} mensagemErro="Não foi possível carregar as categorias." tentarNovamente={() => consultaCategorias.refetch()}>
          <FormularioOrcamento key={versaoForm} orcamento={editando} periodoInicial={periodoOk ? periodo : hojeLocal().slice(0, 7)} categorias={categorias} enviando={ocupado} pausado={salvar.isPaused}
            erro={salvar.isError ? mensagemErroOrcamento(salvar.error) : ''} limparFeedback={() => { salvar.reset(); setSucesso(''); setErroExclusao('') }}
            aoSalvar={formulario => salvar.mutateAsync({ id: editando?.id_orcamento, formulario })} aoCancelar={cancelar} />
        </EstadoDados>
      </div>
      <section aria-labelledby="titulo-lista-orcamentos" className="min-w-0 space-y-4">
        <h2 id="titulo-lista-orcamentos" className="text-xl font-semibold">Meus orçamentos</h2>
        <div className="space-y-3 rounded-lg border border-[#cbd7d1] bg-white p-4">
          <label htmlFor="filtro-orcamentos-periodo" className="block text-sm font-semibold">Mês e ano da consulta</label>
          <div className="flex flex-wrap items-center gap-2">
            <input id="filtro-orcamentos-periodo" type="month" min="0001-01" max="9999-12" value={periodo} onChange={e => setPeriodo(e.target.value)} disabled={ocupado} className="min-h-11 min-w-0 flex-1 rounded-md border border-[#788b82] px-3 py-2" />
            <button type="button" disabled={ocupado} onClick={() => setPeriodo(hojeLocal().slice(0, 7))} className="min-h-11 rounded-md px-3 py-2 text-sm font-semibold text-fin-primaria underline">Mês atual</button>
          </div>
          <p className="text-sm text-fin-secundario">O filtro altera somente a lista. O mês do formulário é independente.</p>
        </div>
        {excluir.isPending && <p role="status" className="text-sm text-fin-secundario">{excluir.isPaused ? 'Aguardando conexão…' : 'Excluindo orçamento…'}</p>}
        {erroExclusao && <p role="alert" className="text-sm font-medium text-fin-erro">{erroExclusao}</p>}
        {!periodoOk ? <p role="status" className="rounded-lg border border-[#cbd7d1] bg-white p-4 text-sm">Selecione um mês e ano válidos para consultar seus orçamentos.</p> : <>
          {[consulta, consultaDespesas, consultaCategorias].some(q => q.isFetching && !q.isPending) && <p role="status" className="text-sm text-fin-secundario">Atualizando dados…</p>}
          {[consulta, consultaDespesas, consultaCategorias].some(q => q.isPaused && q.isPending) && <p role="status" className="text-sm text-fin-secundario">Aguardando conexão…</p>}
          <EstadoDados estado={estado} tituloVazio="Nenhum orçamento neste mês" descricaoVazio="Defina um limite por categoria ou selecione outro mês." mensagemErro="Não foi possível carregar os orçamentos, categorias ou despesas. Tente novamente para calcular os valores corretamente." tentarNovamente={tentarNovamente}>
            <ListaOrcamentos orcamentos={orcamentos} categorias={categorias} despesas={despesas} aoEditar={editar} aoExcluir={confirmarExclusao} bloqueado={ocupado} />
          </EstadoDados>
        </>}
        <p className="text-sm leading-relaxed text-fin-secundario">Ultrapassar o limite não impede o registro de despesas. Categorias sem orçamento não possuem limite definido.</p>
      </section>
    </div>
  </div>
}

export default function Orcamentos() {
  const { sessao } = useAuth()
  const userId = sessao.user.id
  // Troca de usuário reinicia o state local, além de separar as chaves de cache.
  return <GestaoOrcamentos key={userId} userId={userId} />
}
