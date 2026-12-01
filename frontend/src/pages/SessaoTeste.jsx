import { useAuth } from '../contexts/AuthContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import BotaoSair from '../components/BotaoSair.jsx'

// Tela provisória para validar Auth, não é o painel financeiro definitivo.
export default function SessaoTeste() {
  const { sessao, perfil } = useAuth()
  return <AuthLayout titulo={`Olá, ${perfil.nome}`} descricao="Sua sessão e seu perfil foram carregados com sucesso.">
    <dl className="mb-6 divide-y divide-[#cbd7d1] border-y border-[#cbd7d1]">
      <div className="py-4"><dt className="text-sm text-fin-secundario">E-mail</dt><dd className="break-all font-medium">{sessao.user.email}</dd></div>
      <div className="py-4"><dt className="text-sm text-fin-secundario">Perfil de acesso</dt><dd className="font-medium">{perfil.role === 'admin' ? 'Administrador (admin)' : 'Usuário comum (usuario)'}</dd></div>
    </dl>
    <p className="mb-5 text-sm leading-relaxed text-fin-secundario">Os painéis e as rotas protegidas serão implementados nas próximas etapas.</p>
    <BotaoSair />
  </AuthLayout>
}
