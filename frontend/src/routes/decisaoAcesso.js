// Função pura: separa a decisão de acesso da renderização do React.
// Não confunda esta regra de navegação com autorização no banco (RLS).
export function painelDoPerfil(role) {
  if (role === 'admin') return '/admin'
  if (role === 'usuario') return '/painel'
  return null
}

export function decidirAcesso({ sessao, perfil, carregando, erro }, tipo) {
  if (carregando) return { estado: 'loading' }
  if (erro) return { estado: 'erro' }
  if (!sessao) return tipo === 'publica'
    ? { estado: 'liberado' }
    : { estado: 'redirecionar', destino: '/login' }

  const destino = painelDoPerfil(perfil?.role)
  // Não liberamos uma role desconhecida ou um perfil de outra sessão.
  if (!destino || !sessao.user?.id || perfil.id !== sessao.user.id) return { estado: 'erro' }
  if (tipo === 'inicio' || tipo === 'publica') return { estado: 'redirecionar', destino }
  if (tipo === 'admin' && perfil.role !== 'admin') return { estado: 'redirecionar', destino }
  if (tipo === 'usuario' && perfil.role !== 'usuario') return { estado: 'redirecionar', destino }
  if (['privada', 'admin', 'usuario'].includes(tipo)) return { estado: 'liberado' }
  return { estado: 'erro' }
}
