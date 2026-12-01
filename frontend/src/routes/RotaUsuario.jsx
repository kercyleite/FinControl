import ControleAcesso from './ControleAcesso.jsx'

// O administrador não acessa as páginas financeiras individuais.
export default function RotaUsuario() {
  return <ControleAcesso tipo="usuario" />
}
