import { Route, Routes } from 'react-router-dom'
import ControleAcesso from './routes/ControleAcesso.jsx'
import RotaPrivada from './routes/RotaPrivada.jsx'
import RotaAdmin from './routes/RotaAdmin.jsx'
import RotaUsuario from './routes/RotaUsuario.jsx'
import Layout from './components/Layout.jsx'
import PaginaProvisoria from './components/PaginaProvisoria.jsx'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import Painel from './pages/Painel.jsx'
import Admin from './pages/Admin.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'

export default function App() {
  // Router: os grupos de rotas compartilham guards e layout através de Outlet.
  // RLS continua sendo a proteção dos dados, mesmo fora desta interface.
  return <Routes>
    <Route path="/" element={<ControleAcesso tipo="inicio" />} />
    <Route element={<ControleAcesso tipo="publica" />}>
      <Route path="login" element={<Login />} />
      <Route path="cadastro" element={<Cadastro />} />
    </Route>
    <Route element={<RotaPrivada />}>
      <Route element={<Layout />}>
        <Route element={<RotaUsuario />}>
          <Route path="painel" element={<Painel />} />
          <Route path="categorias" element={<PaginaProvisoria titulo="Categorias" descricao="Organize seus gastos por categoria.">Cadastro e consulta serão implementados na etapa 6.</PaginaProvisoria>} />
          <Route path="despesas" element={<PaginaProvisoria titulo="Despesas" descricao="Registre e acompanhe seus gastos.">O cadastro, a consulta, a edição e a exclusão serão implementados na etapa 7.</PaginaProvisoria>} />
          <Route path="orcamentos" element={<PaginaProvisoria titulo="Orçamentos" descricao="Planeje limites mensais por categoria.">O gerenciamento de orçamentos será implementado na etapa 8.</PaginaProvisoria>} />
        </Route>
        <Route element={<RotaAdmin />}>
          <Route path="admin" element={<Admin />} />
        </Route>
      </Route>
    </Route>
    <Route path="*" element={<NaoEncontrada />} />
  </Routes>
}
