import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { mensagemAuth } from '../services/mensagensAuth.js'

export default function BotaoSair() {
  const { sair } = useAuth()
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  async function executar() {
    setEnviando(true); setErro('')
    try { await sair() } catch (error) { setErro(mensagemAuth(error)) }
    finally { setEnviando(false) }
  }
  return <div className="space-y-2">
    <button type="button" disabled={enviando} onClick={executar} className="min-h-12 rounded-md border border-fin-primaria px-4 py-2 font-semibold text-fin-primaria hover:bg-[#e0ece5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fin-primaria disabled:opacity-60">{enviando ? 'Saindo…' : 'Sair'}</button>
    {erro && <p role="alert" className="text-sm text-fin-erro">{erro}</p>}
  </div>
}
