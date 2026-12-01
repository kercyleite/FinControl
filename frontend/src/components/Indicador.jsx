// Props: componente de apresentação compartilhado pelos dois painéis.
export default function Indicador({ titulo, valor, detalhe, alerta = false }) {
  return <div className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-4 sm:p-5">
    <dt className="text-sm font-medium text-fin-secundario">{titulo}</dt>
    <dd className={`mt-2 wrap-anywhere text-xl font-semibold tabular-nums sm:text-2xl ${alerta ? 'text-fin-erro' : 'text-fin-texto'}`}>{valor}</dd>
    {detalhe && <dd className="mt-2 text-sm leading-relaxed text-fin-secundario">{detalhe}</dd>}
  </div>
}
