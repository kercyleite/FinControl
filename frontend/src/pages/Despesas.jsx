import { useState, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext.jsx'
import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import EstadoDados from '../components/EstadoDados.jsx'
import MensagemSucesso from '../components/MensagemSucesso.jsx'
import FormularioDespesa from '../components/FormularioDespesa.jsx'
import ListaDespesas from '../components/ListaDespesas.jsx'
import { estadoDaConsulta } from '../components/estadoConsulta.js'
import { chaveCategorias, listarCategorias } from '../services/categoriaService.js'
import { cadastrarDespesa, chaveDespesas, editarDespesa, excluirDespesa, listarDespesas } from '../services/despesaService.js'
import { formatarCentavos, hojeLocal, mensagemErroDespesa, somarCentavos } from '../services/validacaoDespesa.js'

function GestaoDespesas({ userId }) {
  const queryClient = useQueryClient()
  const [periodo, setPeriodo] = useState(() => hojeLocal().slice(0, 7))
  const [categoria, setCategoria] = useState('')
  const [editando, setEditando] = useState(null)
  const [versaoForm, setVersaoForm] = useState(0)
  const [sucesso, setSucesso] = useState('')
  const [erroExclusao, setErroExclusao] = useState('')
  const areaForm = useRef(null)

  // useQuery: chaves privadas incluem usuário e filtros. Categorias reutilizam o cache da etapa 6.
  const consultaCategorias = useQuery({ queryKey: chaveCategorias(userId), queryFn: ({ signal }) => listarCategorias(userId, signal) })
  const consulta = useQuery({ queryKey: chaveDespesas(userId, periodo, categoria), queryFn: ({ signal }) => listarDespesas(userId, periodo, categoria, signal) })
  const categorias = consultaCategorias.data ?? []
  const despesas = consulta.data ?? []
  const estado = estadoDaConsulta(consulta, despesas.length === 0)

  // useMutation: somente os services acessam Supabase. Invalidar todos os filtros da conta.
  const salvar = useMutation({
    mutationFn: ({ id, formulario }) => id ? editarDespesa(userId, id, formulario) : cadastrarDespesa(userId, formulario),
    onSuccess: async (_data, { id }) => {
      setEditando(null)
      setVersaoForm(v => v + 1)
      setSucesso(id ? 'Despesa atualizada com sucesso!' : 'Despesa cadastrada com sucesso!')
      await queryClient.invalidateQueries({ queryKey: ['despesas', userId] })
    },
  })
  const excluir = useMutation({
    mutationFn: id => excluirDespesa(userId, id),
    onSuccess: async (_data, id) => {
      if (editando?.id_despesa === id) { setEditando(null); setVersaoForm(v => v + 1) }
      salvar.reset()
      setSucesso('Despesa excluída com sucesso!')
      await queryClient.invalidateQueries({ queryKey: ['despesas', userId] })
    },
    onError: error => setErroExclusao(mensagemErroDespesa(error)),
  })
  const ocupado = salvar.isPending || excluir.isPending

  function editar(despesa) {
    if (ocupado) return
    salvar.reset(); setSucesso(''); setErroExclusao('')
    setEditando(despesa); setVersaoForm(v => v + 1)
    areaForm.current?.focus()
  }
  function cancelar() {
    salvar.reset(); setEditando(null); setVersaoForm(v => v + 1)
  }
  function confirmarExclusao(despesa) {
    if (ocupado || !window.confirm(`Excluir a despesa "${despesa.descricao}"? Esta ação não pode ser desfeita.`)) return
    setSucesso(''); setErroExclusao('')
    excluir.mutate(despesa.id_despesa)
  }

  return <div className="space-y-6">
    <CabecalhoPagina titulo="Despesas" descricao="Registre seus gastos, corrija lançamentos e acompanhe o total do período selecionado." />
    <MensagemSucesso>{sucesso}</MensagemSucesso>
    {sucesso && <p className="text-sm text-fin-secundario">A lista respeita os filtros atuais. Altere os filtros se o registro estiver fora do período ou categoria.</p>}
    <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
      <div ref={areaForm} tabIndex={-1} aria-label="Formulário de despesas" className="min-w-0">
        <EstadoDados estado={estadoDaConsulta(consultaCategorias)} mensagemErro="Não foi possível carregar as categorias." tentarNovamente={() => consultaCategorias.refetch()}>
          <FormularioDespesa key={versaoForm} despesa={editando} categorias={categorias} enviando={ocupado} pausado={salvar.isPaused}
            erro={salvar.isError ? mensagemErroDespesa(salvar.error) : ''} limparFeedback={() => { salvar.reset(); setSucesso('') }}
            aoSalvar={formulario => salvar.mutateAsync({ id: editando?.id_despesa, formulario })} aoCancelar={cancelar} />
        </EstadoDados>
      </div>
      <section aria-labelledby="titulo-lista-despesas" className="min-w-0 space-y-4">
        <h2 id="titulo-lista-despesas" className="text-xl font-semibold">Minhas despesas</h2>
        <div className="rounded-lg border border-[#cbd7d1] bg-white p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <label htmlFor="filtro-periodo" className="block text-sm font-semibold">Mês e ano</label>
              <input id="filtro-periodo" type="month" min="0001-01" max="9999-12" value={periodo} onChange={e => setPeriodo(e.target.value)} className="min-h-11 w-full rounded-md border border-[#788b82] px-3 py-2" />
            </div>
            <div className="min-w-0 space-y-2">
              <label htmlFor="filtro-categoria" className="block text-sm font-semibold">Categoria</label>
              <select id="filtro-categoria" value={categoria} onChange={e => setCategoria(e.target.value)} disabled={!consultaCategorias.isSuccess} className="min-h-11 w-full rounded-md border border-[#788b82] bg-white px-3 py-2 disabled:bg-[#e6ebe7]">
                <option value="">Todas</option>
                {categorias.map(c => <option key={c.id_categoria_despesa} value={c.id_categoria_despesa}>{c.nome}{c.ativo ? '' : ' (inativa)'}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setPeriodo(''); setCategoria('') }} className="min-h-11 rounded-md px-3 py-2 text-sm font-semibold text-fin-primaria underline">Limpar filtros</button>
            <button type="button" onClick={() => setPeriodo(hojeLocal().slice(0, 7))} className="min-h-11 rounded-md px-3 py-2 text-sm font-semibold text-fin-primaria underline">Mês atual</button>
            {!periodo && <span className="text-sm text-fin-secundario">Todos os meses</span>}
          </div>
        </div>
        {consulta.isSuccess && <div className="rounded-lg border border-[#cbd7d1] bg-white p-4">
          <p className="text-sm text-fin-secundario">Total das despesas filtradas</p>
          <p className="mt-1 wrap-anywhere text-2xl font-semibold tabular-nums">{formatarCentavos(somarCentavos(despesas))}</p>
          <p className="mt-1 text-sm text-fin-secundario">{despesas.length} {despesas.length === 1 ? 'lançamento' : 'lançamentos'}</p>
        </div>}
        {consulta.isFetching && !consulta.isPending && <p role="status" className="text-sm text-fin-secundario">Atualizando lista…</p>}
        {consulta.isPaused && consulta.isPending && <p role="status" className="text-sm text-fin-secundario">Aguardando conexão…</p>}
        {excluir.isPending && <p role="status" className="text-sm text-fin-secundario">{excluir.isPaused ? 'Aguardando conexão…' : 'Excluindo despesa…'}</p>}
        {erroExclusao && <p role="alert" className="text-sm font-medium text-fin-erro">{erroExclusao}</p>}
        <EstadoDados estado={estado} tituloVazio="Nenhuma despesa encontrada" descricaoVazio="Cadastre uma despesa ou altere os filtros para consultar outros lançamentos." mensagemErro="Não foi possível carregar suas despesas. Verifique a conexão e tente novamente." tentarNovamente={() => consulta.refetch()}>
          <ListaDespesas despesas={despesas} categorias={categorias} aoEditar={editar} aoExcluir={confirmarExclusao} bloqueado={ocupado || !consultaCategorias.isSuccess} />
        </EstadoDados>
      </section>
    </div>
  </div>
}

export default function Despesas() {
  const { sessao } = useAuth()
  const userId = sessao.user.id
  // Reinicia o state local quando a identidade muda.
  return <GestaoDespesas key={userId} userId={userId} />
}
