import { useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import { mensagemAuth } from '../services/mensagensAuth.js'
import Campo from './Campo.jsx'
import { erroCadastro, MINIMO_SENHA, requisitosSenha } from '../services/validacaoAuth.js'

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
  const emEnvio = useRef(false)
  const requisitos = cadastro ? requisitosSenha(senha) : []

  async function enviar(evento) {
    evento.preventDefault() // Evento: evita recarregar a página.
    if (emEnvio.current) return
    setErro(''); setAviso('')
    // Somente o cadastro exige a política atual. Contas existentes podem fazer login.
    if (cadastro) {
      const problema = erroCadastro({ nome, email, senha })
      if (problema) { setErro(problema); return }
    }
    emEnvio.current = true
    setEnviando(true)
    try {
      if (cadastro) {
        const data = await cadastrar({ nome: nome.trim(), email: email.trim(), senha })
        if (!data.session) setAviso('Se o cadastro foi aceito, confira sua caixa de entrada para confirmar a conta ou tente entrar.')
      } else {
        await entrar({ email: email.trim(), senha })
      }
      setSenha('')
      // O AuthContext recebe a sessão; não precisamos forçar uma navegação aqui.
    } catch (error) {
      setErro(mensagemAuth(error))
    } finally {
      emEnvio.current = false
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-5" aria-busy={enviando}>
      <fieldset disabled={enviando} className="min-w-0 space-y-5">
        {cadastro && <Campo id="nome" label="Nome" autoComplete="name" value={nome} onChange={e => setNome(e.target.value)} required maxLength={100} />}
        <Campo id="email" label="E-mail" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required ajuda={cadastro ? 'Use um e-mail real sob seu controle.' : undefined} />
        <Campo id="senha" label="Senha" type={mostrar ? 'text' : 'password'} autoComplete={cadastro ? 'new-password' : 'current-password'} value={senha} onChange={e => setSenha(e.target.value)} required minLength={cadastro ? MINIMO_SENHA : undefined} aria-describedby={cadastro ? 'senha-requisitos' : undefined} />
        {cadastro && <div id="senha-requisitos" className="space-y-2 text-sm">
          <p className="font-medium text-fin-texto">Requisitos da senha</p>
          <ul className="space-y-1.5">
            {requisitos.map(item => (
              <li key={item.id} className={`flex items-start gap-2 ${item.atendido ? 'text-fin-primaria' : 'text-fin-secundario'}`}>
                <span aria-hidden="true" className="w-4 shrink-0 text-center font-bold">{item.atendido ? '✓' : '○'}</span>
                <span>{item.rotulo}<span className="sr-only"> — {item.atendido ? 'atendido' : 'pendente'}</span></span>
              </li>
            ))}
          </ul>
          <p className="text-fin-secundario">Prefira uma senha única com 12 ou mais caracteres.</p>
        </div>}
        <label className="flex min-h-10 items-center gap-2 text-sm text-fin-secundario">
          <input type="checkbox" checked={mostrar} onChange={e => setMostrar(e.target.checked)} className="size-5 accent-fin-primaria focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fin-primaria" /> Mostrar senha
        </label>
        <button type="submit" className="acao-primaria min-h-12 w-full">
          {enviando ? (cadastro ? 'Cadastrando…' : 'Entrando…') : (cadastro ? 'Criar conta' : 'Entrar')}
        </button>
      </fieldset>
      {/* Renderização condicional: feedback vem da resposta do serviço. */}
      {erro && <p role="alert" className="rounded-md border border-fin-erro bg-white p-3 text-sm text-fin-erro">{erro}</p>}
      {aviso && <p role="status" className="rounded-md border border-fin-atencao bg-white p-3 text-sm text-fin-atencao">{aviso}</p>}
    </form>
  )
}
