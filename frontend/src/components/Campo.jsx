// Props ligam label, input e state do formulário, sem duplicar estilos.
export default function Campo({ id, label, ajuda, ...props }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <input id={id} aria-describedby={ajuda ? `${id}-ajuda` : undefined} {...props}
        className="w-full min-h-12 rounded-md border border-[#788b82] bg-white px-3 py-2 text-base text-fin-texto outline-none focus-visible:border-fin-primaria focus-visible:ring-2 focus-visible:ring-fin-primaria focus-visible:ring-offset-2 disabled:bg-[#e6ebe7]" />
      {ajuda && <p id={`${id}-ajuda`} className="text-sm text-fin-secundario">{ajuda}</p>}
    </div>
  )
}
