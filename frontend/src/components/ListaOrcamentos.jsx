import { calcularUsoOrcamento, formatarSaldo, meses } from '../services/validacaoOrcamento.js'
import { formatarCentavos } from '../services/validacaoDespesa.js'

// Componente de apresentação reutilizável também no painel da próxima etapa.
export function ProgressoOrcamento({ uso, nome }) {
  const ultrapassado = uso.estado === 'ultrapassado'
  const atingido = uso.estado === 'atingido'
  return <div className="space-y-2">
    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div><dt className="text-sm text-fin-secundario">Gasto no mês</dt><dd className="wrap-anywhere font-semibold tabular-nums">{formatarCentavos(uso.gasto)}</dd></div>
      <div><dt className="text-sm text-fin-secundario">Limite mensal</dt><dd className="wrap-anywhere font-semibold tabular-nums">{formatarCentavos(uso.limite)}</dd></div>
    </dl>
    <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
      <span className="font-medium">Uso do orçamento</span><span className="wrap-anywhere font-semibold tabular-nums">{uso.percentual}</span>
    </div>
    <div role="progressbar" aria-label={`Uso do orçamento de ${nome}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={uso.progresso} aria-valuetext={`${uso.percentual} do limite utilizado`} className="h-3 overflow-hidden rounded-full bg-[#e0e7e2]">
      <div className={`h-full rounded-full ${ultrapassado ? 'bg-fin-erro' : atingido ? 'bg-fin-atencao' : 'bg-fin-primaria'}`} style={{ width: `${uso.progresso}%` }} />
    </div>
    <p className={`wrap-anywhere text-sm font-semibold ${ultrapassado ? 'text-fin-erro' : atingido ? 'text-fin-atencao' : 'text-fin-primaria'}`}>
      {ultrapassado ? `Limite ultrapassado em ${formatarCentavos(-uso.saldo)} (saldo ${formatarSaldo(uso.saldo)}).` : atingido ? 'Limite atingido. Saldo R$ 0,00.' : `Saldo disponível: ${formatarSaldo(uso.saldo)}`}
    </p>
  </div>
}

export default function ListaOrcamentos({ orcamentos, categorias, despesas, aoEditar, aoExcluir, bloqueado }) {
  const nomes = new Map(categorias.map(c => [c.id_categoria_despesa, c.nome]))
  const lista = [...orcamentos].sort((a, b) => (nomes.get(a.id_categoria_despesa) ?? '').localeCompare(nomes.get(b.id_categoria_despesa) ?? '', 'pt-BR'))
  return <ul className="divide-y divide-[#e0e7e2] rounded-lg border border-[#cbd7d1] bg-white">
    {lista.map(o => {
      const nome = nomes.get(o.id_categoria_despesa) ?? 'Categoria não disponível'
      const uso = calcularUsoOrcamento(o, despesas)
      return <li key={o.id_orcamento} className="min-w-0 space-y-4 p-4 sm:p-5">
        <div><h3 className="wrap-anywhere text-lg font-semibold">{nome}</h3><p className="text-sm text-fin-secundario">{meses[o.mes - 1]} / {o.ano}</p></div>
        <ProgressoOrcamento uso={uso} nome={nome} />
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={bloqueado} onClick={() => aoEditar(o)} aria-label={`Editar orçamento de ${nome}`} className="min-h-11 rounded-md border border-[#788b82] px-3 py-2 text-sm font-medium text-fin-primaria hover:bg-[#edf3ef] disabled:opacity-60">Editar</button>
          <button type="button" disabled={bloqueado} onClick={() => aoExcluir(o)} aria-label={`Excluir orçamento de ${nome}`} className="min-h-11 rounded-md border border-[#dfb9b9] px-3 py-2 text-sm font-medium text-fin-erro hover:bg-[#fff3f3] disabled:opacity-60">Excluir</button>
        </div>
      </li>
    })}
  </ul>
}
