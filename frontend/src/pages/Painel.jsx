import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import Icone from '../components/Icone.jsx'

const atalhos = [
  { destino: '/categorias', nome: 'Categorias', descricao: 'Organize os tipos de gasto.', icone: 'categorias' },
  { destino: '/despesas', nome: 'Despesas', descricao: 'Consulte e registre seus gastos.', icone: 'despesas' },
  { destino: '/orcamentos', nome: 'Orçamentos', descricao: 'Planeje os limites por categoria.', icone: 'orcamentos' },
]

export default function Painel() {
  const { perfil } = useAuth()
  return <section aria-labelledby="titulo-pagina">
    <CabecalhoPagina titulo="Meu painel" descricao={`Olá, ${perfil.nome}. Organize suas despesas e planeje seus limites mensais.`} />
    <section aria-labelledby="resumo-mensal" className="mt-7">
      <h2 id="resumo-mensal" className="text-lg font-semibold">Resumo mensal</h2>
      <div className="mt-3 rounded-lg border border-[#cbd7d1] bg-white p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2 sm:divide-x sm:divide-[#cbd7d1]">
          <div>
            <p className="text-sm text-fin-secundario">Total de despesas</p>
            <p className="mt-2 text-2xl font-semibold text-fin-texto">Não disponível</p>
          </div>
          <div className="sm:pl-6">
            <p className="text-sm text-fin-secundario">Limites planejados</p>
            <p className="mt-2 text-2xl font-semibold text-fin-texto">Não disponível</p>
          </div>
        </div>
        <p className="mt-5 border-t border-[#cbd7d1] pt-4 text-sm text-fin-secundario">A consulta mensal e o acompanhamento por categoria serão integrados na etapa 9.</p>
      </div>
    </section>
    <section aria-labelledby="atalhos" className="mt-8">
      <h2 id="atalhos" className="text-lg font-semibold">Organize suas finanças</h2>
      <p className="mt-1 text-sm text-fin-secundario">Cadastre suas categorias e registre suas despesas. Os orçamentos serão disponibilizados na próxima etapa.</p>
      <div className="mt-3 divide-y divide-[#cbd7d1] rounded-lg border border-[#cbd7d1] bg-white">
        {atalhos.map(item => <Link key={item.destino} to={item.destino} className="flex min-h-16 items-center gap-3 px-4 py-4 hover:bg-[#edf3ef] sm:px-6">
          <Icone nome={item.icone} className="size-6 text-fin-primaria" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{item.nome}</p>
            <p className="mt-1 text-sm text-fin-secundario">{item.descricao}</p>
          </div>
          <Icone nome="seta" className="size-5 text-fin-primaria" />
        </Link>)}
      </div>
    </section>
  </section>
}
