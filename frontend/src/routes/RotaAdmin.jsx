import ControleAcesso from './ControleAcesso.jsx'

// Exige role === 'admin', além de uma sessão válida.
export default function RotaAdmin() {
  return <ControleAcesso tipo="admin" />
}
