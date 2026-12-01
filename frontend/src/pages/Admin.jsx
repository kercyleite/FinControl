import { useAuth } from '../contexts/AuthContext.jsx'
import PaginaProvisoria from '../components/PaginaProvisoria.jsx'

export default function Admin() {
  const { perfil } = useAuth()
  return <PaginaProvisoria titulo="Indicadores gerais" descricao={`Olá, ${perfil.nome}. Esta é a área administrativa do FinControl.`}>
    Somente administradores entram nesta página. Na etapa 9, serão exibidas as contagens gerais de usuários comuns, despesas e orçamentos, sem informações financeiras individuais.
  </PaginaProvisoria>
}
