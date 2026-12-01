// Props: os ícones são decorativos; o texto ao lado identifica cada ação.
// SVGs simples, sem dependência de biblioteca externa.
export default function Icone({ nome, className = 'size-5' }) {
  const desenhos = {
    carteira: <><rect x="3" y="6" width="18" height="15" rx="3"/><path d="M3 9V6l13-3v3M21 12h-5a2.5 2.5 0 0 0 0 5h5"/></>,
    painel: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    categorias: <><path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1"/></>,
    despesas: <><path d="M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM9 9h6M9 13h6M9 17h3"/></>,
    orcamentos: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    indicadores: <><path d="M4 4v16h16M8 16v-4M12 16V8M16 16V5"/></>,
    seta: <path d="M5 12h14m-6-6 6 6-6 6"/>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
    erro: <><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16h.01"/></>,
    sucesso: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  }
  return <svg aria-hidden="true" focusable="false" className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{desenhos[nome]}</svg>
}
