# Etapa 5 — Layout responsivo e componentes de interface

## Aplicação

Extraia o ZIP na raiz do projeto existente, substituindo apenas os arquivos presentes nele. Preserve `.git`, `frontend/.env`, `package-lock.json`, `node_modules` e o banco. Nenhuma dependência nova. Nenhuma alteração de RLS, AuthContext ou caminhos das rotas. Não execute schema.sql novamente.

## O que mudou

- Layout: menu lateral fixo na área visível do desktop (sticky), menu sempre visível em grade no celular, cabeçalho de conta e logout, Outlet e link de salto para o conteúdo. NavLink indica a rota ativa.
- Painel: estrutura do resumo mensal e atalhos reais para as três áreas financeiras. Admin: estrutura dos três indicadores permitidos. Sem dados fictícios; rótulo Não disponível até integração na etapa 9.
- PaginaProvisoria: deixa claro que categorias, despesas e orçamentos ainda não foram implementados.
- Icone: SVGs decorativos locais; texto identifica os links.
- CabecalhoPagina: título, descrição e ação opcional via props.
- EstadoDados: loading, erro com tentativa novamente, vazio com orientação e sucesso com children. Reutilizado em EstadoAuth. MensagemSucesso: feedback de gravação para usar nas próximas etapas.
- estadoDaConsulta: função pura que converte isPending/isError e condição de vazio em estado visual; zero não é automaticamente vazio.

## Uso nos próximos CRUDs (exemplo ilustrativo, ainda não é uma consulta implementada)

```jsx
const estado = estadoDaConsulta(consulta, consulta.data?.length === 0)

return <EstadoDados
  estado={estado}
  tituloVazio="Nenhuma categoria cadastrada"
  descricaoVazio="Cadastre uma categoria para organizar seus gastos."
  tentarNovamente={() => consulta.refetch()}
>
  {/* Renderizar registros reais da consulta aqui. */}
</EstadoDados>
```

A página usa useQuery com service; o componente só recebe props. Em sucesso, mostra children; vazio é um resultado válido; erro oferece refetch; loading indica espera. MensagemSucesso só deve aparecer depois de useMutation confirmar a gravação, e as consultas relacionadas devem ser invalidadas. A função auxiliar pressupõe uma consulta habilitada; não usar isPending sozinho para consultas desabilitadas sem dados.

## Testar (PowerShell do VS Code)

```powershell
cd frontend
node --test tests/rotas.test.js tests/estados.test.js
npm.cmd run dev
```

Resultado esperado dos testes: 46 aprovados (40 de rotas e 6 de estados).

| Cenário | Resultado esperado |
|---|---|
| Login usuario | /painel, menu com quatro links, nome e botão Sair |
| Clique nos atalhos | Abrem /categorias, /despesas e /orcamentos sem recarga completa |
| Login admin | /admin, somente Indicadores no menu, três contagens marcadas Não disponível |
| Acesso manual a rota proibida | Redireciona conforme etapa 4 |
| Larguras 360, 768, 1024 e 1440 px | Menu acessível, sem rolagem horizontal da página; menu lateral a partir de lg (1024px padrão) |
| Tab e Shift+Tab | Foco visível nos links e botões; link Pular para o conteúdo aparece ao receber foco |
| Enter no link de salto | Foco no conteúdo principal |
| Nome muito longo | Quebra de linha sem estourar cabeçalho |
| F5 em rota autorizada | Sessão e layout mantidos |
| Erro real ao consultar perfil | Mensagem e Tentar novamente, sem liberar conteúdo privado |
| Sair | Retorna ao login; nenhuma área financeira fica visível |

Em DevTools use Ctrl+Shift+M para testar dimensões; confira 404, login e cadastro também. Vazio e sucesso de dados de negócio só serão exercitados com dados reais nas próximas etapas; os testes unitários validam a decisão, não a renderização. Não modifique RLS para simular falhas.

## Impeccable

O ambiente não conseguiu resolver registry.npmjs.org; a instalação e o launcher não foram executados. Foram consultadas as instruções públicas da skill (https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md) e referências de criação e modo Operate; revisão manual de código, não auditoria visual. No ambiente local, siga o SKILL.md instalado e seu setup; no agente compatível, peça revisão das rotas /painel, /admin, /categorias, /despesas, /orcamentos e dos estados de autenticação com os comandos existentes na versão local. A edição pública consultada prevê critique, audit e adapt. Não execute /impeccable como comando PowerShell. Registrar os resultados da revisão em docs/design.md; auditoria e polimento finais permanecem na etapa 10. Não foi possível executar build nem renderização real aqui.

## Compilar e versionar

Interrompa Vite (Ctrl+C), ainda em frontend:

```powershell
npm.cmd run build
cd ..
git check-ignore frontend/.env
git status
git add frontend/src frontend/tests/estados.test.js docs/design.md docs/etapa5-layout.md
git --no-pager diff --cached --stat
git status
git commit -m "feat: cria layout responsivo e estados de interface"
git --no-pager log --oneline
```

Não versionar .env, node_modules, dist ou arquivos locais da skill sem revisão. Não é necessário git push ainda.

## Conceitos

Props e children; componentes reutilizáveis; Context para nome e role; listas com map; renderização condicional de links/estados; Router com NavLink, Link e Outlet; eventos para refetch; Tailwind responsivo; acessibilidade. A autorização real continua no RLS. Encerramento da infraestrutura de segunda-feira; próxima etapa: criação e consulta de categorias.
