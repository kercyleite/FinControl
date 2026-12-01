// Props: um cabeçalho para os painéis e futuros formulários/listas.
export default function CabecalhoPagina({ titulo, descricao, acao }) {
  return <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#cbd7d1] pb-5">
    <div className="min-w-0 flex-1 basis-60">
      <h1 id="titulo-pagina" className="wrap-anywhere text-3xl font-bold tracking-tight sm:text-4xl">{titulo}</h1>
      {descricao && <p className="mt-2 max-w-2xl wrap-anywhere leading-relaxed text-fin-secundario">{descricao}</p>}
    </div>
    {acao && <div className="max-w-full">{acao}</div>}
  </header>
}
