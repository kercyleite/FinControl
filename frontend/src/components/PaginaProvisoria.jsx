import CabecalhoPagina from './CabecalhoPagina.jsx'
import Icone from './Icone.jsx'

// Estrutura provisória: não confundir ausência de implementação com banco vazio.
export default function PaginaProvisoria({ titulo, descricao, children }) {
  return <section aria-labelledby="titulo-pagina">
    <CabecalhoPagina titulo={titulo} descricao={descricao} />
    <div className="mt-6 flex max-w-2xl items-start gap-3 rounded-lg border border-[#cbd7d1] bg-white p-5 sm:p-6">
      <Icone nome="info" className="size-6 text-fin-primaria" />
      <div className="min-w-0">
        <p className="font-semibold">Funcionalidade em preparação</p>
        <p className="mt-2 text-sm leading-relaxed text-fin-secundario">{children}</p>
      </div>
    </div>
  </section>
}
