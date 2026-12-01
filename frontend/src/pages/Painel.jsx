import { useAuth } from '../contexts/AuthContext.jsx'
import PaginaProvisoria from '../components/PaginaProvisoria.jsx'

export default function Painel() {
  const { perfil } = useAuth()
  return <PaginaProvisoria titulo="Meu painel" descricao={`Olá, ${perfil.nome}. Aqui você acompanhará suas finanças pessoais.`}>
    Esta página é exclusiva do usuário comum. Os totais mensais e o progresso dos orçamentos serão carregados do Supabase na etapa 9.
  </PaginaProvisoria>
}
