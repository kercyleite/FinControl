// Props: reutiliza a estrutura sem simular registros ou indicadores financeiros.
export default function PaginaProvisoria({ titulo, descricao, children }) {
  return <section aria-labelledby="titulo-pagina" className="max-w-2xl">
    <h1 id="titulo-pagina" className="break-words text-3xl font-bold tracking-tight sm:text-4xl">{titulo}</h1>
    <p className="mt-3 leading-relaxed text-fin-secundario">{descricao}</p>
    <div className="mt-8 rounded-lg border border-[#cbd7d1] bg-white p-5 sm:p-7">
      <p className="font-semibold text-fin-primaria">Acesso autorizado</p>
      <p className="mt-2 text-sm leading-relaxed text-fin-secundario">{children}</p>
    </div>
    <p className="mt-4 text-sm text-fin-secundario">Etapa 4 · Estrutura provisória, sem consulta de dados financeiros.</p>
  </section>
}
