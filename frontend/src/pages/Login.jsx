import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import FormularioAuth from '../components/FormularioAuth.jsx'

export default function Login() {
  return <AuthLayout titulo="Entre na sua conta" descricao="Acesse o FinControl para acompanhar seus gastos."
    rodape={<>Ainda não tem conta? <Link className="font-semibold text-fin-primaria underline underline-offset-4" to="/cadastro">Criar conta</Link></>}>
    <FormularioAuth modo="login" />
  </AuthLayout>
}
