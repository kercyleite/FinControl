import Icone from './Icone.jsx'

// Exibir depois que useMutation confirmar a operação, nunca antes.
export default function MensagemSucesso({ children }) {
  if (!children) return null
  return <p role="status" className="flex items-start gap-2 rounded-md border border-[#b5d4c5] bg-[#e0ece5] p-3 text-sm font-medium text-fin-primaria">
    <Icone nome="sucesso" /> <span className="min-w-0 wrap-anywhere">{children}</span>
  </p>
}
