import AuthLayout from '../components/AuthLayout.jsx'
import BotaoSair from '../components/BotaoSair.jsx'
import EstadoDados from '../components/EstadoDados.jsx'

// Props: reaproveita os estados visuais sem alterar a decisão de acesso.
export default function EstadoAuth({ carregando, erro, sessao, tentarNovamente, pausado }) {
  if (carregando) return <AuthLayout titulo="Carregando sua conta" descricao="Verificando a sessão e o perfil.">
    <EstadoDados estado={pausado ? 'pausado' : 'loading'} />
  </AuthLayout>

  return <AuthLayout titulo="Não foi possível carregar a conta" descricao="Confira a conexão ou tente consultar seu perfil novamente.">
    <EstadoDados estado="erro" mensagemErro={erro?.message || 'Perfil ausente ou inválido. O acesso não foi liberado.'} tentarNovamente={tentarNovamente} />
    {sessao && <div className="mt-4"><BotaoSair /></div>}
  </AuthLayout>
}
