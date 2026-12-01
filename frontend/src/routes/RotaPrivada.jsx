import ControleAcesso from './ControleAcesso.jsx'

// Exige sessão e perfil válido; Outlet renderiza as rotas filhas.
export default function RotaPrivada() {
  return <ControleAcesso tipo="privada" />
}
