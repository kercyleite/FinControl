import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import BotaoSair from './BotaoSair.jsx'

const linksUsuario = [
  { destino: '/painel', nome: 'Painel' },
  { destino: '/categorias', nome: 'Categorias' },
  { destino: '/despesas', nome: 'Despesas' },
  { destino: '/orcamentos', nome: 'Orçamentos' },
]
const linksAdmin = [{ destino: '/admin', nome: 'Indicadores' }]

// Estrutura mínima de navegação compartilhada. O layout definitivo chega na etapa 5.
export default function Layout() {
  const { perfil } = useAuth()
  const admin = perfil.role === 'admin'
  const links = admin ? linksAdmin : linksUsuario
  return <div className="min-h-dvh bg-fin-fundo text-fin-texto">
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-white focus:p-3">Pular para o conteúdo</a>
    <header className="border-b border-[#cbd7d1] bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="min-w-0 max-w-full">
          <p className="text-xl font-bold tracking-tight text-fin-primaria">FinControl</p>
          <p className="mt-1 break-words text-sm text-fin-secundario">{perfil.nome} · {admin ? 'Administrador' : 'Usuário'}</p>
        </div>
        <BotaoSair />
      </div>
      <nav aria-label="Navegação principal" className="mx-auto flex max-w-5xl flex-wrap gap-1 px-5 pb-3 sm:px-8">
        {/* Lista e renderização condicional por perfil; NavLink indica a página atual. */}
        {links.map(link => <NavLink key={link.destino} to={link.destino} end
          className={({ isActive }) => `min-h-11 rounded-md px-3 py-3 text-sm font-medium ${isActive ? 'bg-[#e0ece5] text-fin-primaria underline underline-offset-4' : 'text-fin-secundario hover:bg-fin-fundo'}`}>
          {link.nome}
        </NavLink>)}
      </nav>
    </header>
    <main id="conteudo" tabIndex={-1} className="mx-auto max-w-5xl px-5 py-9 sm:px-8">
      {/* Outlet: o Router troca somente o conteúdo interno. */}
      <Outlet />
    </main>
  </div>
}
