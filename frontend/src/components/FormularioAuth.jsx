import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { mensagemAuth } from '../services/mensagensAuth.js'
import Campo from './Campo.jsx'

// Props: o mesmo formulário atende login e cadastro.
export default function FormularioAuth({ modo }) {
  const cadastro = modo === 'cadastro'
  const { entrar, cadastrar } = useAuth()
  // State: os valores digitados são controlados pelo React.
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')

  async function enviar(evento) {
    evento.preventDefault() // Evento: evita recarregar a página.
    if (enviando) return
    setErro(''); setAviso('')
    if (cadastro && (!nome.trim() || nome.trim().length > 100)) {
      setErro('Informe um nome de 1 a 100 caracteres.'); return
    }
    setEnviando(true)
    try {
      if (cadastro) {
        const data = await cadastrar({ nome: nome.trim(), email: email.trim(), senha })
        if (!data.session) setAviso('Se o cadastro foi aceito, confira seu e-mail para confirmar a conta ou tente entrar. Na aula, a confirmação deve estar desativada.')
      } else {
        await entrar({ email: email.trim(), senha })
      }
      setSenha('')
      // O AuthContext recebe a sessão; não precisamos forçar uma navegação aqui.
    } catch (error) {
      setErro(mensagemAuth(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-5" aria-busy={enviando}>
      <fieldset disabled={enviando} className="min-w-0 space-y-5">
        {cadastro && <Campo id="nome" label="Nome" autoComplete="name" value={nome} onChange={e => setNome(e.target.value)} required maxLength={100} />}
        <Campo id="email" label="E-mail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <Campo id="senha" label="Senha" type={mostrar ? 'text' : 'password'} autoComplete={cadastro ? 'new-password' : 'current-password'} value={senha} onChange={e => setSenha(e.target.value)} required minLength={cadastro ? 6 : undefined} ajuda={cadastro ? 'Use pelo menos 6 caracteres (ou o mínimo configurado no Supabase).' : undefined} />
        <label className="flex min-h-10 items-center gap-2 text-sm text-fin-secundario">
          <input type="checkbox" checked={mostrar} onChange={e => setMostrar(e.target.checked)} className="size-5 accent-fin-primaria focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fin-primaria" /> Mostrar senha
        </label>
        <button type="submit" className="min-h-12 w-full rounded-md bg-fin-primaria px-4 py-3 font-semibold text-white hover:bg-[#105640] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fin-primaria disabled:bg-[#465b54] disabled:cursor-wait">
          {enviando ? (cadastro ? 'Cadastrando…' : 'Entrando…') : (cadastro ? 'Criar conta' : 'Entrar')}
        </button>
      </fieldset>
      {/* Renderização condicional: feedback vem da resposta do serviço. */}
      {erro && <p role="alert" className="rounded-md border border-fin-erro bg-white p-3 text-sm text-fin-erro">{erro}</p>}
      {aviso && <p role="status" className="rounded-md border border-fin-atencao bg-white p-3 text-sm text-fin-atencao">{aviso}</p>}
    </form>
  )
}
