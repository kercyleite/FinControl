import AuthLayout from '../components/AuthLayout.jsx'
import BotaoSair from '../components/BotaoSair.jsx'

// Props: o mesmo estado visual atende todas as rotas que dependem do perfil.
export default function EstadoAuth({ carregando, erro, sessao, tentarNovamente }) {
  if (carregando) return <AuthLayout titulo="Carregando sua conta" descricao="Verificando a sessão e o perfil.">
    <p role="status" className="text-fin-secundario">Carregando…</p>
  </AuthLayout>

  return <AuthLayout titulo="Não foi possível carregar a conta" descricao="Confira a conexão ou tente consultar seu perfil novamente.">
    <p role="alert" className="mb-5 text-fin-erro">{erro?.message || 'Perfil ausente ou inválido. O acesso não foi liberado.'}</p>
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={tentarNovamente} className="min-h-12 rounded-md bg-fin-primaria px-4 py-2 font-semibold text-white">Tentar novamente</button>
      {sessao && <BotaoSair />}
    </div>
  </AuthLayout>
}
