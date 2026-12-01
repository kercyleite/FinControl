# Etapa 4 — Rotas protegidas

Leia specs/telas-rotas.md e specs/permissoes.md. Esta entrega não modifica o SQL, .env, AuthContext, package.json ou as dependências. Extraia o ZIP na raiz do projeto, substituindo App.jsx e design.md. SessaoTeste.jsx fica sem uso; pode ser removido com git rm (veja abaixo).

## Implementação

- RotaPrivada: sessão e perfil válido. RotaAdmin: role admin. RotaUsuario: role usuario. Os três reutilizam ControleAcesso e decidirAcesso; Navigate com replace redireciona, Outlet renderiza a rota filha. A função pura é testada sem dependências adicionais.
- Login/cadastro públicos redirecionam contas autenticadas ao painel correspondente. O início também redireciona. A 404 pública é independente do estado da sessão.
- Layout compartilhado mínimo com NavLink, nome, role e logout. Etapa 5 refinará o layout. As telas de negócio são provisórias: não exibem dados inventados nem consultam indicadores ainda.
- Inicialização espera a sessão e o perfil. Erros ou perfil ausente/inválido bloqueiam acesso e permitem tentar novamente/sair. O cache e a inscrição de Auth permanecem como na etapa 3.
- RLS e privilégios do banco continuam responsáveis pela segurança dos dados. Este commit não altera as permissões do Supabase.

## Testar (PowerShell, VS Code)

Na raiz:

```powershell
cd frontend
node --test tests/rotas.test.js
npm.cmd run dev
```

Use a URL do Vite; se necessário execute npm.cmd install antes. Na barra de endereços, digite cada caminho abaixo e confira a URL final. Teste com as contas reais de teste já existentes, alternando pelo botão Sair.

| Rota digitada | Visitante | usuario | admin |
|---|---|---|---|
| / | /login | /painel | /admin |
| /login | Login | /painel | /admin |
| /cadastro | Cadastro | /painel | /admin |
| /painel | /login | Painel | /admin |
| /categorias | /login | Categorias (provisória) | /admin |
| /despesas | /login | Despesas (provisória) | /admin |
| /orcamentos | /login | Orçamentos (provisória) | /admin |
| /admin | /login | /painel | Indicadores (provisória) |
| /nao-existe | 404 | 404 | 404 |

- F5 em rota autorizada: deve restaurar a sessão sem exibir login durante a inicialização.
- Sair em rota protegida: deve voltar ao login. Botão Voltar ou URL direta não devem liberar a página.
- Trocar de conta: nome, perfil e navegação devem corresponder à nova sessão.
- Em janela anônima, teste as rotas privadas sem afetar a sessão principal.
- Em DevTools, teste largura de 360 px e navegação por Tab. O menu provisório deve quebrar linha e indicar a rota atual. Confira a 404 e seu botão de retorno.
- Se a consulta de perfil falhar, o conteúdo protegido não deve aparecer. Verifique feedback de erro, retry e logout. Não altere o RLS para simular uma falha.
- Testes de regra de navegação com Node não substituem testes no navegador nem os testes RLS da etapa 1.

## Impeccable

O ambiente desta entrega não contém a skill instalada; a tentativa offline de instalação não encontrou o pacote skills em cache. A instalação local do aluno e a execução do agente não são acessíveis aqui. Foram aplicadas as orientações visuais de docs/design.md e revisão estática manual; não afirmar auditoria automatizada ou visual concluída. No agente compatível que já usa a skill, confira a versão instalada e seu SKILL.md antes de pedir revisão das novas telas /painel, /admin, /categorias, /despesas, /orcamentos e /nao-existe. Não execute /impeccable no PowerShell como comando nativo. Auditoria final permanece planejada para etapa 10.

## Compilar e versionar

Interrompa Vite com Ctrl+C; ainda em frontend:

```powershell
npm.cmd run build
cd ..
git check-ignore frontend/.env
git status
# A tela da etapa 3 ficou obsoleta; remova somente se existir.
if (Test-Path frontend/src/pages/SessaoTeste.jsx) { git rm frontend/src/pages/SessaoTeste.jsx }
git add frontend/src frontend/tests docs/design.md docs/etapa4-rotas.md
git diff --cached --stat
git status
git commit -m "feat: protege rotas por sessao e perfil"
git log --oneline
```

Não versionar .env, dist, node_modules. Não é necessário enviar ao GitHub ainda. No ambiente de criação, foram realizados testes unitários da regra e verificação sintática/imports; build e testes com o Supabase do aluno dependem do ambiente local.

## Conceitos

React Router (Routes, Route, Outlet, Navigate replace, NavLink), Context (useAuth), props (ControleAcesso, EstadoAuth, PaginaProvisoria), listas (map do menu), renderização condicional (perfis e estados). Função pura para testar decisões. Sem CRUD, useMutation ou novos serviços nesta etapa.
