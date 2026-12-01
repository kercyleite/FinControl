# Item 5 — Telas e rotas

Status: proposta para validação. Caminhos em português, interface em português brasileiro.

| Rota | Tela | Acesso | Aula |
|---|---|---|---|
| / | Redirecionamento conforme sessão e role | Todos | SEG |
| /login | E-mail, senha, entrar e link para cadastro | Pública | SEG |
| /cadastro | Nome, e-mail, senha, cadastrar | Pública | SEG |
| /painel | Resumo mensal, gastos por categoria e limites | usuario | SEG estrutura; QUA dados |
| /categorias | Lista e formulário de criação de categorias | usuario | QUA |
| /despesas | Lista, filtros, criar, editar e excluir | usuario | QUA |
| /orcamentos | Lista mensal, criar, editar, excluir e uso do limite | usuario | QUA |
| /admin | Contagens gerais de usuários, despesas e orçamentos | admin | SEG estrutura; QUA dados |
| * | Página 404, link para retorno | Todos | SEG |

## Navegação e proteção

- `RotaPrivada`: espera a inicialização do AuthContext; sem sessão, redireciona para /login com `<Navigate replace />`. Com sessão, libera Outlet. Não redireciona antes de carregar a sessão/perfil.
- `RotaAdmin`: exige sessão e role admin. Usuario é redirecionado para /painel; sem sessão vai para /login.
- Proposta de `RotaUsuario`: impede que admin entre nas telas financeiras e o redireciona para /admin. A separação coincide com a matriz de permissões. Pode ser um guard simples adicional ou uma checagem equivalente no grupo de rotas do usuário.
- Perfil ausente ou erro na busca: mensagem de erro e tentativa novamente (sem liberar acesso); opção de sair. Não presumir role usuario se a consulta falhar.
- Login/cadastro com sessão e perfil válido redirecionam ao painel correspondente. Após sair, limpar sessão e cache de dados privados e retornar ao login.
- Layout compartilhado com Outlet, nome do usuário, navegação por perfil e botão Sair. Usuário: Painel, Categorias, Despesas, Orçamentos. Admin: Indicadores. Em celular, menu compacto acessível.

## Conteúdo e estados

Login e cadastro: labels, inputs controlados, erros compreensíveis e estado de envio. Não disponibilizar seleção de role.

Painel: seletor de mês/ano, total de despesas, resumo por categoria e progresso dos orçamentos. Sem dados, orientar a criação da primeira categoria/despesa. Se ultrapassar o limite, mostrar texto e cor de alerta, sem bloquear registros.

Categorias: nome, descrição opcional e listagem. Não incluir edição, exclusão ou desativação nesta versão.

Despesas: filtro por mês e categoria; formulário compartilhado de cadastro/edição; categoria, descrição, valor e data. Confirmar exclusão. Sem categoria ativa, orientar cadastro.

Orçamentos: categoria, mês, ano, limite; formulário compartilhado de cadastro/edição; lista com gasto, limite e saldo. Confirmar exclusão. Informar duplicidade claramente.

Admin: três cartões de contagem, sem tabela de usuários ou gastos individuais. Zero é um resultado válido, não um erro.

Todas as telas com dados: carregamento, erro com botão Tentar novamente (refetch), estado vazio com orientação e sucesso. Mensagens de gravação não devem aparecer antes de confirmação do backend.
