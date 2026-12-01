# Etapa 10 — Qualidade, acessibilidade e refinamento

## Escopo

Revisão manual de todas as páginas, sem alterar regras de negócio, RLS, SQL, stack, dependências, .env ou rotas. Não antecipar publicação. A auditoria com a skill Impeccable permanece pendente por indisponibilidade de instalação no ambiente.

## Achados e correções

| Área | Achado | Correção / situação |
|---|---|---|
| Login, cadastro e 404 | Aba e foco pouco específicos | AuthLayout sincroniza título e foca h1; mantém labels e formulário controlado |
| Layout | Foco permanecia no link após navegação | useEffect com pathname foca main; menu mais estreito no desktop, conteúdo mais amplo |
| Painel usuário | Consulta inicial pausada parecia carregamento indefinido | EstadoDados diferencia pausa; resumo só é calculado após sucesso; aviso quando atualização em cache está pausada |
| Admin | Mesmo problema de pausa | EstadoDados e aviso de contagens em cache |
| Categorias | Feedback de operação anterior continuava ao editar campos | Limpa feedback ao digitar; estado de pausa centralizado |
| Despesas | Estilos repetidos e quebra de valor pouco legível | Ações compartilhadas e wrap-anywhere; estado de pausa centralizado |
| Orçamentos | Estado de pausa duplicado na página | EstadoDados compartilhado; ações padronizadas; cálculos preservados |
| AuthContext | Busca de perfil pausada parecia loading | Informa pausa ao EstadoAuth sem liberar rota |
| Geral | Botões de ações semelhantes com estilos diferentes | Classes acao-primaria, acao-secundaria, acao-perigo, estado desabilitado e largura limitada |
| Geral | Componentes provisórios sem imports | Remoção manual de PaginaProvisoria, SessaoTeste e configuracaoService (ZIP não remove arquivos existentes) |
| Geral | README ainda descrevia a etapa inicial | Atualizado para refletir a aplicação existente |

Contraste estático (WCAG, luminância relativa): texto/fundo 13,83:1; secundário/branco 7,28:1; secundário/fundo 6,76:1; branco/primária 6,45:1; erro/branco 7,45:1; atenção/branco 6,54:1; primária/sucesso 5,31:1; texto do menu/fundo escuro 12,50:1; borda de campo/branco 3,61:1; texto desabilitado/fundo 6,03:1. Pares principais atingem meta 4,5:1 de texto normal e 3:1 para borda de controle. Não é certificação WCAG; contraste real, foco, leitor de tela e layout precisam ser conferidos no navegador.

## Impeccable — pendência explícita

A instalação offline do comando exigido retornou ENOTCACHED; `npm ping` retornou EAI_AGAIN para registry.npmjs.org. Não há SKILL.md instalado disponível, nem setup, auditoria automatizada ou inspeção renderizada neste ambiente. Foram consultadas referências públicas, sem afirmar que a skill foi executada. Links: https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/SKILL.md e https://impeccable.style/docs/audit/ e https://impeccable.style/docs/polish/.

No Windows, na raiz do projeto, se ainda não instalado: `npx.cmd skills add https://github.com/pbakaus/impeccable --skill impeccable`. Localize o SKILL.md com `Get-ChildItem -Path . -Recurse -Force -Filter SKILL.md -ErrorAction SilentlyContinue | Where-Object { $_.Directory.Name -eq 'impeccable' } | Select-Object -ExpandProperty FullName`. Se não estiver na raiz, confira a pasta de skills do agente escolhido. Leia o arquivo instalado, registre versão e comandos e execute o setup indicado. Não executar /impeccable no PowerShell: é invocação de agente. Se disponíveis na versão instalada, use critique/audit para login, cadastro, painel, categorias, despesas, orçamentos, admin e 404; depois polish e nova auditoria. Use apenas a sintaxe da versão instalada (alguns agentes usam $impeccable). Abra Vite no navegador com contas de teste; não compartilhe credenciais. Preserve a stack e não altere regras de negócio sem aprovação. Registre achados e correções; se não for possível executar, documente e valide com o professor antes de considerar esse requisito cumprido.

## Validação no Windows

Extrair ZIP na raiz. Preservar .git, .env e package-lock.json. Para remover os três arquivos obsoletos, na raiz (se existirem):

```powershell
$obsoletos = @('frontend/src/components/PaginaProvisoria.jsx', 'frontend/src/pages/SessaoTeste.jsx', 'frontend/src/services/configuracaoService.js')
foreach ($arquivo in $obsoletos) {
    if (Test-Path $arquivo) { Remove-Item -LiteralPath $arquivo }
}
cd frontend
node --test
npm.cmd run dev
```

Esperado: 184 testes, 0 falhas. Verificar as oito páginas em 360, 768, 1024 e 1440px; sem rolagem horizontal, títulos claros, links ativos e controles operáveis. Com Tab/Shift+Tab, conferir foco visível, link de salto, labels, navegação e foco na nova página. Conferir títulos nas abas. Testar login inválido, logout, F5, conta comum e admin, lista vazia, erro e retry, criação/edição/exclusão de teste com confirmação. Em DevTools Network, usar Offline e consultar um período ainda não consultado; espera-se aviso de conexão em vez de zeros. Se já existir cache, pode manter valores anteriores; a indicação de pausa depende de o TanStack Query tentar atualizar. Voltar Online para retomar. Testar erro HTTP separadamente, pois offline pode pausar em vez de produzir erro. Não usar dados reais sensíveis nos testes.

Interromper Vite com Ctrl+C e executar `npm.cmd run build`. Não prossiga se houver erro. Repetir a auditoria após eventuais alterações. Voltar à raiz:

```powershell
cd ..
git check-ignore frontend/.env
git status
git add -A -- frontend/src frontend/tests docs/design.md docs/etapa10-qualidade.md README.md frontend/README.md
git --no-pager diff --cached --stat
git status
git commit -m "refactor: padroniza interface e melhora acessibilidade"
git --no-pager log --oneline
```

Não incluir .env, dist, node_modules ou credenciais. Aguardar OK para Etapa 11.

## Evidências dos 26 requisitos

Legenda: I = implementado/documentado no código ou estrutura, com validação funcional anterior relatada pelo aluno; V = validar nesta etapa em navegador; P = pendente. Não equivale a homologação do professor.

| Nº | Requisito | Evidência | Estado |
|---:|---|---|---|
| 1 | Individual | README e escopo acadêmico; autoria é responsabilidade do aluno | I (declaração) |
| 2 | React + Vite | package.json, vite.config.js, main.jsx | I |
| 3 | Banco persistente | schema.sql, services Supabase | I |
| 4 | Estrutura coerente | modelo-dados.md e schema.sql | I |
| 5 | Duas entidades relacionadas | categorias, despesas, orçamentos, FKs | I |
| 6 | Autenticação | authService, AuthContext, login/cadastro | I |
| 7 | Dois perfis | profiles.role | I |
| 8 | Permissões diferentes | matriz, RLS, RPC | I |
| 9 | CRUD | services e páginas de despesas/orçamentos | I |
| 10 | Organização | components/pages/contexts/services/routes | I |
| 11 | Reutilização | Campo, EstadoDados, Indicador, formulários | I |
| 12 | Props | formulário, indicador, estados | I |
| 13 | State | formulários e filtros | I |
| 14 | Eventos | onChange, onSubmit, onClick | I |
| 15 | Formulários | login, cadastro e CRUD | I |
| 16 | Listas e condicionais | map e condições de renderização | I |
| 17 | React Router | App.jsx, BrowserRouter | I |
| 18 | Navegação | Layout/NavLink/Outlet | I |
| 19 | Rotas protegidas | RotaPrivada, RotaAdmin, RotaUsuario | I |
| 20 | Controle por perfil | decidirAcesso, policies e RPC | I |
| 21 | Dados remotos | services com supabase-js | I |
| 22 | Loading, Erro, Sucesso | EstadoDados, MensagemSucesso e formulários | V |
| 23 | TanStack Query | useQuery, useMutation, invalidateQueries | I |
| 24 | Interface responsiva | Tailwind, foco e layout; falta validar no navegador e Impeccable | V |
| 25 | Git e GitHub | commits locais relatados; push remoto ainda pendente | P |
| 26 | Aplicação publicada | Vercel e Auth URLs na Etapa 12 | P |

## Verificações executadas

184 testes unitários passaram (178 existentes + 6 novos de pausa/prioridade de erros). A sintaxe e os caminhos de imports relativos foram inspecionados com parser disponível no ambiente, sem adicionar TypeScript ao projeto. Não foi executado build, teste no navegador, Supabase real ou Impeccable. As etapas anteriores foram validadas pelo aluno; os resultados desta etapa ainda precisam de validação local.

Conceitos: reutilização de componentes e CSS, props, useEffect, useRef, Context, Router, estados TanStack Query, renderização condicional, acessibilidade e Git. RLS continua sendo o limite de segurança.
