import { useEffect, useRef } from 'react'

// Props: este layout recebe conteúdo diferente sem duplicar a estrutura visual.
export default function AuthLayout({ titulo, descricao, children, rodape }) {
  const tituloRef = useRef(null)
  useEffect(() => {
    document.title = `${titulo} | FinControl`
    tituloRef.current?.focus()
  }, [titulo])
  return (
    <main className="min-h-dvh bg-fin-fundo text-fin-texto lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <aside className="flex flex-col justify-between gap-8 bg-fin-primaria px-6 py-7 text-white sm:px-10 lg:min-h-dvh lg:px-12 lg:py-12">
        <div className="flex items-center gap-3 text-xl font-bold tracking-tight">
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="26" height="20" rx="4"/><path d="M3 12V7l19-4v4M29 15h-8a3 3 0 0 0 0 6h8"/><path d="M22 18h.1"/></svg>
          FinControl
        </div>
        <div className="hidden max-w-sm lg:block">
          <p className="text-4xl font-semibold leading-tight tracking-tight">Suas despesas, no seu controle.</p>
          <p className="mt-5 leading-relaxed text-[#e3f2eb]">Organize seus gastos por categoria e acompanhe os limites que você definiu para cada mês.</p>
          <div className="mt-10 border-t border-white/30 pt-5 text-sm text-[#e3f2eb]">Controle financeiro pessoal · Projeto acadêmico</div>
        </div>
        <p className="hidden text-sm text-[#e3f2eb] lg:block">Despesas e orçamentos em um só lugar.</p>
      </aside>
      <section aria-labelledby="titulo-auth" className="flex min-w-0 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 lg:py-12">
        <div className="mx-auto w-full max-w-sm">
          <h1 ref={tituloRef} tabIndex={-1} id="titulo-auth" className="text-3xl font-bold tracking-tight">{titulo}</h1>
          <p className="mt-3 mb-7 leading-relaxed text-fin-secundario">{descricao}</p>
          {children}
          {rodape && <div className="mt-7 border-t border-[#cbd7d1] pt-5 text-sm text-fin-secundario">{rodape}</div>}
        </div>
      </section>
    </main>
  )
}
