import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext.jsx'
import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import EstadoDados from '../components/EstadoDados.jsx'
import Indicador from '../components/Indicador.jsx'
import { estadoDaConsulta } from '../components/estadoConsulta.js'
import { chaveIndicadoresAdmin, consultarIndicadoresAdmin } from '../services/adminService.js'

const indicadores = [ ['total_usuarios', 'Usuários comuns'], ['total_despesas', 'Despesas registradas'], ['total_orcamentos', 'Orçamentos cadastrados'] ]

export default function Admin() {
  const { perfil } = useAuth()
  // useQuery consulta exclusivamente a RPC; não acessa tabelas de negócio.
  const consulta = useQuery({ queryKey: chaveIndicadoresAdmin(perfil.id), queryFn: ({ signal }) => consultarIndicadoresAdmin(perfil.id, signal) })
  const estado = estadoDaConsulta(consulta)
  const semRegistros = consulta.data && indicadores.every(([campo]) => consulta.data[campo] === 0n)
  return <section aria-labelledby="titulo-pagina" className="space-y-6">
    <CabecalhoPagina titulo="Indicadores gerais" descricao="Acompanhe a utilização da plataforma sem consultar informações financeiras individuais." acao={<button type="button" disabled={consulta.isFetching} onClick={() => consulta.refetch()} className="acao-secundaria">{consulta.isFetching ? 'Atualizando…' : 'Atualizar indicadores'}</button>} />
    {estado === 'sucesso' && consulta.isPaused && <p role="status" className="text-sm text-fin-atencao">Sem conexão para atualizar. Exibindo as últimas contagens consultadas.</p>}
    <EstadoDados estado={estado} mensagemErro="Não foi possível consultar os indicadores administrativos." tentarNovamente={() => consulta.refetch()}>
      {consulta.data && <section aria-labelledby="contagens" className="space-y-4">
        <h2 id="contagens" className="text-lg font-semibold">Utilização do FinControl</h2>
        <dl className="grid gap-3 sm:grid-cols-3">{indicadores.map(([campo, titulo]) => <Indicador key={campo} titulo={titulo} valor={consulta.data[campo].toLocaleString('pt-BR')} />)}</dl>
        {semRegistros && <EstadoDados estado="vazio" tituloVazio="Nenhum registro de negócio ainda" descricaoVazio="As contagens serão atualizadas conforme os usuários utilizarem a plataforma." />}
        <p className="text-sm leading-relaxed text-fin-secundario">Contagens de toda a plataforma. Nenhum nome, e-mail ou valor financeiro individual é exibido.</p>
      </section>}
    </EstadoDados>
  </section>
}
