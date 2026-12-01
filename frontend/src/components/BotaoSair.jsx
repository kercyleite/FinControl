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
  return <div className="min-w-0 max-w-full space-y-2">
    <button type="button" disabled={enviando} onClick={executar} className="acao-secundaria min-h-12">{enviando ? 'Saindo…' : 'Sair'}</button>
    {erro && <p role="alert" className="wrap-anywhere text-sm text-fin-erro">{erro}</p>}
  </div>
}
