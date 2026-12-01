import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'

// A rota curinga é pública e não depende de dados remotos.
export default function NaoEncontrada() {
  return <AuthLayout titulo="Página não encontrada" descricao="O endereço solicitado não corresponde a uma página do FinControl.">
    <p className="mb-5 text-sm font-medium text-fin-secundario">Erro 404</p>
    <Link to="/" replace className="inline-flex min-h-12 items-center rounded-md bg-fin-primaria px-4 py-2 font-semibold text-white">Voltar ao início</Link>
  </AuthLayout>
}
