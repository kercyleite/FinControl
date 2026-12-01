import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext.jsx'
import AuthLayout from './components/AuthLayout.jsx'
import BotaoSair from './components/BotaoSair.jsx'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import SessaoTeste from './pages/SessaoTeste.jsx'

export default function App() {
  const { sessao, perfil, carregando, erro, tentarNovamente } = useAuth()
  // Antes de renderizar páginas, esperamos a sessão e o perfil.
  if (carregando) return <AuthLayout titulo="Carregando sua conta" descricao="Verificando a sessão e o perfil."><p role="status" className="text-fin-secundario">Carregando…</p></AuthLayout>
  if (erro || (sessao && !perfil)) return <AuthLayout titulo="Não foi possível carregar a conta" descricao="Confira a conexão e a configuração do Supabase.">
    <p role="alert" className="mb-5 text-fin-erro">{erro?.message || 'Perfil não encontrado.'}</p>
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={tentarNovamente} className="min-h-12 rounded-md bg-fin-primaria px-4 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fin-primaria">Tentar novamente</button>
      {sessao && <BotaoSair />}
    </div>
  </AuthLayout>

  // Navegação mínima para testar Auth. Guards e 404 definitivos chegam na etapa 4.
  return <Routes>
    <Route path="/login" element={sessao ? <Navigate to="/" replace /> : <Login />} />
    <Route path="/cadastro" element={sessao ? <Navigate to="/" replace /> : <Cadastro />} />
    <Route path="/" element={sessao ? <SessaoTeste /> : <Navigate to="/login" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
