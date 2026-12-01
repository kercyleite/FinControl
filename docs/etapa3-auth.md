# Etapa 3 — Autenticação

## Como aplicar (Windows / PowerShell)

Extraia o ZIP na raiz do projeto existente, preservando `.git`, `frontend/.env`, `package-lock.json` e as dependências já instaladas. Não recrie o banco. Não há novas dependências do aplicativo.

Na raiz, instale Impeccable conforme a disciplina:

```powershell
npx.cmd skills add https://github.com/pbakaus/impeccable --skill impeccable
```

Selecione instalação no projeto e o agente que você realmente utiliza, se o instalador perguntar. Localize o SKILL.md instalado:

```powershell
Get-ChildItem -Path . -Recurse -Force -Filter SKILL.md -ErrorAction SilentlyContinue | Where-Object { $_.Directory.Name -eq 'impeccable' } | Select-Object -ExpandProperty FullName
```

Abra o arquivo encontrado. A edição pública consultada (4.12.1) documenta o launcher `scripts/impeccable.cmd context` no Windows, executado a partir da raiz. Se e somente se existir a mesma estrutura e a instrução na versão instalada, execute:

```powershell
& .\.agents\skills\impeccable\scripts\impeccable.cmd context
```

Ajuste o caminho ao local real. Em agente compatível com a skill, use os comandos de revisão `critique` e `audit` com alvos `/login`, `/cadastro` e `/` (sessão autenticada), conforme SKILL.md. `/impeccable` é uma instrução para um agente de IA que carregou a skill, não um comando nativo do PowerShell. A edição instalada pode diferir; não suponha comandos inexistentes. Para a direção visual, leia docs/design.md.

**Limitação:** a tentativa de instalar a skill neste ambiente expirou. Foi lido o SKILL.md público e as referências de criação, qualidade e modo Operate. A revisão manual do fonte não equivale a executar a skill nem a inspecionar páginas renderizadas. Setup, revisão com agente e auditoria visual permanecem pendentes de execução local. Referência: https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md

## Executar

```powershell
cd frontend
npm.cmd run dev
```

Use a URL informada pelo Vite. Se não houver node_modules, execute `npm.cmd install` antes. Não substitua `.env`. Se o servidor já estava aberto, reinicie-o.

## Testes de aceitação

| Teste | Resultado esperado |
|---|---|
| Abrir / sem sessão | Redireciona para /login |
| Login com senha incorreta | Mensagem em português, formulário habilitado após resposta |
| Cadastro de novo e-mail com nome e senha | Sessão iniciada (confirmação desativada); perfil usuario |
| Cadastro com confirmação ativa | Mensagem orienta confirmação/entrada, sem fingir sessão |
| Login com usuário A | Nome, e-mail e role usuario |
| Atualizar a página (F5) | Sessão restaurada |
| Sair | Volta para login; cache anterior removido |
| Login com admin | Role admin, vinda de profiles |
| Login com B após sair de A | Nenhum perfil de A na interface |
| Abrir /cadastro enquanto logado | Volta à página de sessão |
| Falha de consulta ao perfil | Bloqueia acesso, permite tentar novamente ou sair |
| Teclado e janela estreita (~360 px) | Campos com labels, foco visível, conteúdo sem rolagem horizontal |

No SQL Editor, confira o cadastro sem modificar dados:

```sql
select p.nome, p.role, u.email
from public.profiles p join auth.users u on u.id = p.id;
```

A role nova precisa ser `usuario`. Não altere a role pela interface. Não execute novamente schema.sql.

## Compilar e versionar

Interrompa o Vite (Ctrl+C), na pasta frontend:

```powershell
npm.cmd run build
cd ..
git check-ignore frontend/.env
git status
git add frontend/src docs/design.md docs/etapa3-auth.md
git diff --cached --stat
git status
git commit -m "feat: implementa autenticacao e contexto de usuario"
```

Não versionar `.env`, `node_modules` ou `dist`. Se o instalador da skill gerar arquivos próprios, examine-os separadamente antes de decidir versioná-los. Não execute `git add .` indiscriminadamente.

## Conceitos

Props (AuthLayout/Campo/FormularioAuth); state e eventos (formulários controlados); useEffect (assinatura e cleanup); Context (sessão e perfil); useQuery (perfil remoto, cache por ID, retry e refetch); React Router (Link, Routes, Navigate replace); serviços (Auth e consulta). Login/cadastro/logout são operações de sessão, tratadas pelo Context e estado de envio; mutações de dados de negócio usarão useMutation e invalidateQueries nas etapas de CRUD. O cache é limpo ao trocar de identidade ou sair. RLS é a fronteira de segurança; a interface não a substitui.

A rota `/` é uma tela temporária de diagnóstico autenticado; `/painel`, `/admin`, guards e 404 serão implementados na etapa 4. Não há indicadores nem CRUD nesta entrega. Não foi possível executar npm/build nem testar a API do aluno neste ambiente.
