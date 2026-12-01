import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import EstadoAuth from './EstadoAuth.jsx'
import { decidirAcesso } from './decisaoAcesso.js'

// Context + Router: decide o que renderizar antes de montar uma página protegida.
export default function ControleAcesso({ tipo }) {
  const auth = useAuth()
  const decisao = decidirAcesso(auth, tipo)
  if (decisao.estado === 'loading' || decisao.estado === 'erro') {
    return <EstadoAuth {...auth} />
  }
  if (decisao.estado === 'redirecionar') {
    // replace evita manter a rota proibida no histórico do navegador.
    return <Navigate to={decisao.destino} replace />
  }
  return <Outlet />
}
