# FinControl — Controle de despesas e orçamentos

Projeto individual da disciplina Desenvolvimento Front-end — Sistemas de Informação. Aplicação web para registrar gastos, definir limites mensais e acompanhar o planejamento financeiro pessoal.

**Situação:** funcionalidades implementadas; 239 testes unitários aprovados no ambiente de preparação. Homologação local e publicação devem ser confirmadas conforme o [registro de entrega](docs/entrega-final.md). Este repositório não contém credenciais nem contas de demonstração.

## Funcionalidades

- Cadastro, login e logout com Supabase Auth; perfil criado pelo banco.
- Usuário comum: categorias (cadastro e consulta), CRUD de despesas e CRUD de orçamentos, filtros por período e categoria.
- Painel pessoal: totais, distribuição de gastos, saldo dos orçamentos e alertas de limite.
- Administrador: somente três contagens agregadas, sem leitura de dados financeiros individuais de outras contas.
- Interface responsiva, estados de consulta e feedback de operações.

## Tecnologias e arquitetura

React, Vite, JavaScript, Tailwind CSS v4, React Router DOM, TanStack Query, Supabase Auth, PostgreSQL e Row Level Security (RLS). O frontend usa services para acessar o Supabase; não possui servidor próprio. Quatro tabelas públicas: `profiles`, `categorias_despesas`, `despesas`, `orcamentos`. A autorização é garantida no banco por RLS e pela RPC administrativa, não apenas pelas rotas da interface.

```text
frontend/       Aplicação React, testes e scripts de homologação
database/       Esquema SQL e testes RLS
docs/           Visão, arquitetura, design, etapas e entrega
specs/          Histórias, modelo, permissões e rotas
```

## Executar localmente

1. Instale Git e Node.js compatível com `frontend/package.json` (24 LTS recomendado). Clone o repositório ou use a cópia local existente.
2. Configure um projeto Supabase **novo** segundo [database/GUIA.md](database/GUIA.md); execute `schema.sql` somente uma vez. Se o banco já estiver configurado, não repita.
3. No PowerShell, a partir da raiz:

```powershell
cd frontend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd ci
```

Se não existir `package-lock.json`, use `npm.cmd install` em vez de `npm.cmd ci` e versione o lockfile. Preencha `.env` com `VITE_SUPABASE_URL` (URL HTTPS) e `VITE_SUPABASE_PUBLISHABLE_KEY` (chave `sb_publishable_...`). Variáveis VITE_ são expostas no cliente: nunca use `service_role`, secret key, senha do banco ou token pessoal.

```powershell
node --test
npm.cmd run dev
```

Abra a URL mostrada pelo Vite. Para compilar, pare o servidor com Ctrl+C e execute `npm.cmd run build`; `npm.cmd run preview` serve a versão compilada localmente.

## Testes e segurança

- 239 testes unitários na Etapa 11.1 (inclui regras de cadastro, CRUDs e indicadores).
- Testes da API e RLS: [roteiro](docs/etapa11-homologacao.md), [resultados](docs/resultado-homologacao.md) e `database/homologacao_rls.sql`.
- A confirmação de e-mail desativada é uma concessão **somente para demonstração acadêmica com dados fictícios**; para uso público real, verificar titularidade, configurar SMTP, testar o fluxo de confirmação e revisar segurança. Não divulgar senhas de teste no GitHub.

## Publicação

Vercel: Root Directory `frontend`, preset Vite, build `npm run build`, output `dist`. Configure as duas variáveis VITE_ no painel antes de publicar; `frontend/vercel.json` habilita o acesso direto às rotas React. Configure Site URL e Redirect URLs no Supabase. Siga o [guia de publicação](docs/etapa12-publicacao.md) e registre os endereços e testes em [entrega-final.md](docs/entrega-final.md).

## Documentação

- [Visão](docs/visao.md), [arquitetura](docs/arquitetura.md) e [design](docs/design.md) — registros históricos do planejamento e evolução.
- [Funcionalidades](specs/funcionalidades.md), [modelo de dados](specs/modelo-dados.md), [permissões](specs/permissoes.md) e [rotas](specs/telas-rotas.md).
- [Qualidade](docs/etapa10-qualidade.md), [correções de autenticação](docs/etapa11.1-auth.md) e [roteiro de apresentação](docs/apresentacao.md).

A revisão Impeccable automatizada não foi comprovada no ambiente de preparação; registrar execução ou impedimento no relatório. A avaliação e o aceite acadêmico dependem do professor.
