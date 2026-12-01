import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext.jsx'
import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import EstadoDados from '../components/EstadoDados.jsx'
import FormularioCategoria from '../components/FormularioCategoria.jsx'
import { estadoDaConsulta } from '../components/estadoConsulta.js'
import { cadastrarCategoria, chaveCategorias, listarCategorias } from '../services/categoriaService.js'
import { mensagemErroCategoria } from '../services/validacaoCategoria.js'

function ListaCategorias({ categorias }) {
  return <ul className="divide-y divide-[#e0e7e2] rounded-lg border border-[#cbd7d1] bg-white">
    {categorias.map(categoria => <li key={categoria.id_categoria_despesa} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 py-4">
      <div className="min-w-0 flex-1 basis-36">
        <p className="wrap-anywhere font-semibold">{categoria.nome}</p>
        <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-sm text-fin-secundario">{categoria.descricao || 'Sem descrição'}</p>
      </div>
      <span className={`shrink-0 text-sm font-medium ${categoria.ativo ? 'text-fin-primaria' : 'text-fin-secundario'}`}>
        {categoria.ativo ? 'Ativa' : 'Inativa'}
      </span>
    </li>)}
  </ul>
}

function GestaoCategorias({ userId }) {
  const queryClient = useQueryClient()
  // useQuery: consulta real, com cache individual e cancelamento ao trocar de página.
  const consulta = useQuery({
    queryKey: chaveCategorias(userId),
    queryFn: ({ signal }) => listarCategorias(userId, signal),
  })
  const cadastro = useMutation({
    mutationFn: formulario => cadastrarCategoria(userId, formulario),
    // Após confirmar o INSERT, atualizar a lista pelo servidor, sem dados fictícios.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chaveCategorias(userId) }),
  })
  const categorias = consulta.data ?? []
  const estado = estadoDaConsulta(consulta, categorias.length === 0)

  return <div className="space-y-7">
    <CabecalhoPagina titulo="Categorias" descricao="Organize seus gastos para classificar despesas e planejar orçamentos." />
    <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
      <FormularioCategoria aoCadastrar={formulario => cadastro.mutateAsync(formulario)}
        enviando={cadastro.isPending} pausado={cadastro.isPaused} limparFeedback={cadastro.reset}
        erro={cadastro.isError ? mensagemErroCategoria(cadastro.error) : ''}
        sucesso={cadastro.isSuccess ? 'Categoria cadastrada com sucesso!' : ''} />
      <section aria-labelledby="titulo-lista-categorias" className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="titulo-lista-categorias" className="text-xl font-semibold">Minhas categorias</h2>
          {consulta.isSuccess && <p className="text-sm tabular-nums text-fin-secundario">{categorias.length} {categorias.length === 1 ? 'categoria' : 'categorias'}</p>}
        </div>
        {consulta.isFetching && !consulta.isPending && <p role="status" className="text-sm text-fin-secundario">Atualizando lista…</p>}
        {consulta.isPaused && consulta.isPending && <p role="status" className="text-sm text-fin-secundario">Aguardando conexão…</p>}
        <EstadoDados estado={estado} tituloVazio="Nenhuma categoria cadastrada"
          descricaoVazio="Use o formulário para criar sua primeira categoria."
          mensagemErro="Não foi possível carregar suas categorias. Verifique a conexão e tente novamente."
          tentarNovamente={() => consulta.refetch()}>
          <ListaCategorias categorias={categorias} />
        </EstadoDados>
      </section>
    </div>
  </div>
}

export default function Categorias() {
  // A rota já exige sessão e role usuario. A chave reinicia o state ao trocar de conta.
  const { sessao } = useAuth()
  const userId = sessao.user.id
  return <GestaoCategorias key={userId} userId={userId} />
}
