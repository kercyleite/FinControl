import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import FormularioAuth from '../components/FormularioAuth.jsx'

export default function Cadastro() {
  return <AuthLayout titulo="Crie sua conta" descricao="Comece a organizar suas despesas e seus orçamentos."
    rodape={<>Já possui conta? <Link className="font-semibold text-fin-primaria underline underline-offset-4" to="/login">Entrar</Link></>}>
    <FormularioAuth modo="cadastro" />
  </AuthLayout>
}
