import { formatarCentavos } from '../services/validacaoDespesa.js'

// Gráfico de barras horizontal, com texto equivalente para leitores de tela.
// Cada barra representa a participação daquela categoria no total de despesas.
export default function DistribuicaoDespesas({ distribuicao }) {
  if (!distribuicao.length) return <p className="text-sm text-fin-secundario">Nenhuma despesa neste período.</p>
  return <ul className="space-y-5">
    {distribuicao.map(item => <li key={item.id} className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="min-w-0 wrap-anywhere font-medium">{item.nome}</span>
        <span className="wrap-anywhere font-semibold tabular-nums">{formatarCentavos(item.valor)}</span>
      </div>
      <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-[#e0e7e2]"><div className="h-full rounded-full bg-fin-primaria" style={{ width: `${item.percentual}%` }} /></div>
      <p className="text-sm text-fin-secundario">{item.percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do total{!item.comLimite && ' · Sem limite definido'}</p>
    </li>)}
  </ul>
}
