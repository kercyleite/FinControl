import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import BotaoSair from './BotaoSair.jsx'
import Icone from './Icone.jsx'

const linksUsuario = [
  { destino: '/painel', nome: 'Painel', icone: 'painel' },
  { destino: '/categorias', nome: 'Categorias', icone: 'categorias' },
  { destino: '/despesas', nome: 'Despesas', icone: 'despesas' },
  { destino: '/orcamentos', nome: 'Orçamentos', icone: 'orcamentos' },
]
const linksAdmin = [{ destino: '/admin', nome: 'Indicadores', icone: 'indicadores' }]

// Context + Router: o layout é compartilhado; Outlet troca somente a página.
export default function Layout() {
  const { perfil } = useAuth()
  const { pathname } = useLocation()
  const conteudo = useRef(null)
  // Router + useEffect: a navegação por teclado começa na nova página.
  useEffect(() => {
    conteudo.current?.focus()
  }, [pathname])
  const admin = perfil.role === 'admin'
  const links = admin ? linksAdmin : linksUsuario

  return <div className="min-h-dvh bg-fin-fundo text-fin-texto lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:p-3 focus:text-fin-texto">Pular para o conteúdo</a>
    <aside className="bg-fin-texto px-4 py-4 text-white sm:px-6 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:px-5 lg:py-8">
      <div className="flex items-center gap-3">
        <Icone nome="carteira" className="size-8 text-[#bce4d3]" />
        <div>
          <p className="text-xl font-bold tracking-tight">FinControl</p>
          <p className="text-xs text-[#c4d9d0]">{admin ? 'Área administrativa' : 'Finanças pessoais'}</p>
        </div>
      </div>
      <nav aria-label="Navegação principal" className={`mt-5 grid gap-2 ${admin ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-4'} lg:mt-10 lg:grid-cols-1`}>
        {/* Listas e renderização condicional: cada perfil recebe seu próprio menu. */}
        {links.map(link => <NavLink key={link.destino} to={link.destino} end
          className={({ isActive }) => `flex min-h-11 min-w-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-white ${isActive ? 'bg-[#e0ece5] text-fin-texto underline underline-offset-4' : 'text-[#e2eee8] hover:bg-white/10'}`}>
          <Icone nome={link.icone} /> <span className="min-w-0 wrap-break-word">{link.nome}</span>
        </NavLink>)}
      </nav>
      <p className="mt-auto hidden border-t border-white/20 pt-5 text-xs leading-relaxed text-[#c4d9d0] lg:block">Controle financeiro pessoal<br/>Projeto acadêmico</p>
    </aside>
    <div className="min-w-0">
      <header className="border-b border-[#cbd7d1] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8 lg:px-10">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-fin-secundario">{admin ? 'Administrador' : 'Minha conta'}</p>
            <p className="wrap-anywhere text-base font-semibold">{perfil.nome}</p>
          </div>
          <BotaoSair />
        </div>
      </header>
      <main ref={conteudo} id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-7xl min-w-0 px-4 py-7 sm:px-8 sm:py-10 lg:px-10">
        <Outlet />
      </main>
    </div>
  </div>
}
