import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import * as auth from '../services/authService.js'
import { consultarPerfil } from '../services/perfilService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(null)
  const [iniciando, setIniciando] = useState(true)
  const [erroSessao, setErroSessao] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const idAnterior = useRef(null)
  const queryClient = useQueryClient()

  // useEffect: inscreve uma vez no evento e remove a inscrição no cleanup.
  // INITIAL_SESSION também recupera a sessão armazenada ao recarregar a página.
  useEffect(() => {
    let ativo = true
    let cancelar
    setIniciando(true)
    setErroSessao(null)
    try {
      cancelar = auth.observarSessao((_evento, novaSessao) => {
        if (!ativo) return
        const novoId = novaSessao?.user?.id ?? null
        if (idAnterior.current && idAnterior.current !== novoId) {
          // Apaga dados privados da conta anterior, incluindo consultas em andamento.
          queryClient.clear()
        }
        idAnterior.current = novoId
        // Callback síncrono: não fazemos novas chamadas Supabase aqui.
        setSessao(novaSessao)
        setIniciando(false)
        setErroSessao(null)
      })
    } catch (error) {
      setErroSessao(error)
      setIniciando(false)
    }
    return () => { ativo = false; cancelar?.() }
  }, [queryClient, tentativa])

  const id = sessao?.user?.id
  // useQuery: leitura remota com cache separado por identidade e cancelamento.
  const consultaPerfil = useQuery({
    queryKey: ['perfil', id],
    queryFn: ({ signal }) => consultarPerfil(id, signal),
    enabled: Boolean(id) && !iniciando && !erroSessao,
  })
  // Não assumir uma role quando há erro, nem mostrar perfil de outra conta.
  const perfil = id && !consultaPerfil.isError && consultaPerfil.data?.id === id
    ? consultaPerfil.data : null
  const carregando = iniciando || Boolean(id && consultaPerfil.isPending && !erroSessao)
  const erro = erroSessao || (id ? consultaPerfil.error : null)

  function tentarNovamente() {
    if (erroSessao) setTentativa(n => n + 1)
    else if (id) return consultaPerfil.refetch()
  }

  return (
    <AuthContext.Provider value={{
      sessao, perfil, carregando, erro, tentarNovamente,
      pausado: Boolean(id && consultaPerfil.isPending && consultaPerfil.isPaused),
      entrar: auth.entrar, cadastrar: auth.cadastrar, sair: auth.sair,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth deve ser utilizado dentro de AuthProvider.')
  return contexto
}
