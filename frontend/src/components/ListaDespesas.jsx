import { formatarData, formatarValor } from '../services/validacaoDespesa.js'

// Props e map: a lista não conhece o banco nem as mutações.
export default function ListaDespesas({ despesas, categorias, aoEditar, aoExcluir, bloqueado }) {
  const nomes = new Map(categorias.map(c => [c.id_categoria_despesa, c.nome]))
  return <ul className="divide-y divide-[#e0e7e2] rounded-lg border border-[#cbd7d1] bg-white">
    {despesas.map(d => <li key={d.id_despesa} className="grid min-w-0 gap-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 basis-36">
          <p className="wrap-anywhere font-semibold">{d.descricao}</p>
          <p className="mt-1 wrap-anywhere text-sm text-fin-secundario">{nomes.get(d.id_categoria_despesa) ?? 'Categoria não disponível'} · <time dateTime={d.data_despesa}>{formatarData(d.data_despesa)}</time></p>
        </div>
        <p className="break-all text-lg font-semibold tabular-nums">{formatarValor(d.valor)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={bloqueado} onClick={() => aoEditar(d)} aria-label={`Editar ${d.descricao}`} className="min-h-11 rounded-md border border-[#788b82] px-3 py-2 text-sm font-medium text-fin-primaria hover:bg-[#edf3ef] disabled:opacity-60">Editar</button>
        <button type="button" disabled={bloqueado} onClick={() => aoExcluir(d)} aria-label={`Excluir ${d.descricao}`} className="min-h-11 rounded-md border border-[#dfb9b9] px-3 py-2 text-sm font-medium text-fin-erro hover:bg-[#fff3f3] disabled:opacity-60">Excluir</button>
      </div>
    </li>)}
  </ul>
}
