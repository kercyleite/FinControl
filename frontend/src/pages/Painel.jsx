import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext.jsx'
import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import EstadoDados from '../components/EstadoDados.jsx'
import Indicador from '../components/Indicador.jsx'
import DistribuicaoDespesas from '../components/DistribuicaoDespesas.jsx'
import { ProgressoOrcamento } from '../components/ListaOrcamentos.jsx'
import { chaveCategorias, listarCategorias } from '../services/categoriaService.js'
import { chaveDespesas, listarDespesas } from '../services/despesaService.js'
import { chaveOrcamentos, listarOrcamentos } from '../services/orcamentoService.js'
import { formatarCentavos, hojeLocal } from '../services/validacaoDespesa.js'
import { formatarSaldo, periodoValido } from '../services/validacaoOrcamento.js'
import { resumirMes, estadoPainel } from '../services/indicadores.js'

const linkClass = 'inline-flex min-h-11 items-center rounded-md px-3 py-2 font-semibold text-fin-primaria underline underline-offset-4 hover:bg-[#edf3ef]'

function PainelMensal({ userId, nome }) {
  // State controla o período; a chave do useQuery muda junto com o filtro.
  const [periodo, setPeriodo] = useState(() => hojeLocal().slice(0, 7))
  const valido = periodoValido(periodo)
  const categorias = useQuery({ queryKey: chaveCategorias(userId), queryFn: ({ signal }) => listarCategorias(userId, signal) })
  const despesas = useQuery({ queryKey: chaveDespesas(userId, periodo, ''), queryFn: ({ signal }) => listarDespesas(userId, periodo, '', signal), enabled: valido })
  const orcamentos = useQuery({ queryKey: chaveOrcamentos(userId, periodo), queryFn: ({ signal }) => listarOrcamentos(userId, periodo, signal), enabled: valido })
  const consultas = [categorias, despesas, orcamentos]
  const estado = estadoPainel(consultas)
  // Só calcular quando as três fontes tiveram sucesso. Erro não significa zero.
  const resumo = valido && estado === 'sucesso' ? resumirMes({ userId, periodo, categorias: categorias.data, despesas: despesas.data, orcamentos: orcamentos.data }) : null
  function tentarNovamente() { for (const q of consultas) if (q.isError) q.refetch() }
  return <section aria-labelledby="titulo-pagina" className="space-y-6">
    <CabecalhoPagina titulo="Meu painel" descricao={`Olá, ${nome}. Acompanhe seus gastos e limites mensais.`} acao={<Link to="/despesas" className="acao-primaria">Registrar despesa</Link>} />
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><label htmlFor="periodo-painel" className="block text-sm font-semibold">Mês e ano da consulta</label><input id="periodo-painel" type="month" min="0001-01" max="9999-12" value={periodo} onChange={e => setPeriodo(e.target.value)} className="mt-2 min-h-11 max-w-full rounded-md border border-[#788b82] bg-white px-3 py-2" /></div>
      <button type="button" className={linkClass} onClick={() => setPeriodo(hojeLocal().slice(0, 7))}>Mês atual</button>
    </div>
    {valido && estado === 'sucesso' && consultas.some(q => q.isPaused) && <p role="status" className="text-sm text-fin-atencao">Sem conexão para atualizar. Exibindo os últimos dados consultados.</p>}
    {valido && estado === 'sucesso' && consultas.some(q => q.isFetching) && <p role="status" className="text-sm text-fin-secundario">Atualizando resumo…</p>}
    {!valido ? <p role="alert" className="text-sm text-fin-erro">Selecione um mês e ano válidos.</p> :
      <EstadoDados estado={estado} mensagemErro="Não foi possível carregar o resumo mensal completo." tentarNovamente={tentarNovamente}>
        {resumo && <div className="space-y-7">
          <dl className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            <Indicador titulo="Despesas do mês" valor={formatarCentavos(resumo.totalDespesas)} detalhe={`${resumo.quantidadeDespesas} lançamento(s) em todas as categorias`} />
            <Indicador titulo="Limites planejados" valor={formatarCentavos(resumo.totalLimites)} detalhe={`${resumo.acompanhamentos.length} orçamento(s)`} />
            <Indicador titulo="Saldo dos orçamentos" valor={resumo.saldo === null ? 'Sem limite definido' : formatarSaldo(resumo.saldo)} detalhe="Considera somente categorias com orçamento." alerta={resumo.saldo !== null && resumo.saldo < 0n} />
            <Indicador titulo="Gastos sem orçamento" valor={formatarCentavos(resumo.gastoSemLimite)} detalhe="Despesas de categorias sem limite neste mês." />
          </dl>
          {resumo.ultrapassados > 0 && <p role="status" className="rounded-md border border-[#dfb9b9] bg-white p-4 font-medium text-fin-erro">{resumo.ultrapassados} orçamento(s) ultrapassaram o limite. Confira as categorias abaixo.</p>}
          {!resumo.quantidadeDespesas && !resumo.acompanhamentos.length && <EstadoDados estado="vazio" tituloVazio="Nenhum lançamento ou orçamento neste mês" descricaoVazio="Comece cadastrando uma categoria, uma despesa ou um limite mensal." acaoVazio={<Link to="/categorias" className={linkClass}>Abrir categorias</Link>} />}
          <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
            <section aria-labelledby="gastos-categoria" className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-4 sm:p-6">
              <h2 id="gastos-categoria" className="text-lg font-semibold">Gastos por categoria</h2>
              <p className="mb-5 mt-1 text-sm text-fin-secundario">Participação de cada categoria no total do mês.</p>
              <DistribuicaoDespesas distribuicao={resumo.distribuicao} />
              <Link to="/despesas" className={`${linkClass} mt-4`}>Ver despesas</Link>
            </section>
            <section aria-labelledby="limites-categoria" className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-4 sm:p-6">
              <h2 id="limites-categoria" className="text-lg font-semibold">Acompanhamento dos limites</h2>
              <p className="mt-1 text-sm text-fin-secundario">Gasto nas categorias planejadas: {formatarCentavos(resumo.gastoComLimite)}.</p>
              {!resumo.acompanhamentos.length ? <p className="mt-5 text-sm text-fin-secundario">Sem limite definido neste período.</p> : <ul className="mt-4 divide-y divide-[#cbd7d1]">{resumo.acompanhamentos.map(item => <li key={item.id} className="space-y-3 py-4"><h3 className="wrap-anywhere font-semibold">{item.nome}</h3><ProgressoOrcamento uso={item.uso} nome={item.nome} /></li>)}</ul>}
              <Link to="/orcamentos" className={`${linkClass} mt-4`}>Gerenciar orçamentos</Link>
            </section>
          </div>
        </div>}
      </EstadoDados>}
  </section>
}

export default function Painel() {
  const { perfil } = useAuth()
  // Chave da conta reinicia o state em caso de troca de identidade.
  return <PainelMensal key={perfil.id} userId={perfil.id} nome={perfil.nome} />
}
