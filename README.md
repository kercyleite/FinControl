# FinControl — Controle de despesas e orçamentos

Projeto individual da disciplina Desenvolvimento Front-end — Sistemas de Informação.

**Status:** Etapa 0 — documentação inicial, sujeita à validação do professor. Ainda não há aplicação executável, banco criado, repositório remoto ou deploy.

## Objetivo

Registrar despesas pessoais por categoria, planejar orçamentos mensais e acompanhar limites. O admin consulta somente indicadores agregados da plataforma.

## Stack

React + Vite + JavaScript, Tailwind CSS v4 via @tailwindcss/vite, React Router DOM, TanStack Query, Supabase (Auth, PostgreSQL, RLS e supabase-js), Git/GitHub e Vercel. Ambiente dos alunos: Windows, terminal PowerShell do VS Code.

## Documentação (ler antes de codificar)

- [Visão](docs/visao.md)
- [Funcionalidades](specs/funcionalidades.md)
- [Modelo de dados](specs/modelo-dados.md)
- [Matriz de permissões](specs/permissoes.md)
- [Telas e rotas](specs/telas-rotas.md)
- [Arquitetura e cronograma](docs/arquitetura.md)
- [Direção visual](docs/design.md)

## Como revisar esta etapa

Extraia o ZIP, abra a pasta FinControl no VS Code e confira os documentos. No terminal PowerShell, use `Get-ChildItem docs,specs` e `Get-Content specs/permissoes.md -Encoding UTF8` para verificar os arquivos. Não há npm install nem execução de SQL nesta etapa.

Se ainda não houver repositório Git na pasta, use `git init`. Em seguida, `git status`, `git add README.md .gitignore docs specs`, `git diff --cached` e `git commit -m "docs: define escopo e arquitetura do FinControl"`. Se já houver repositório, pule git init. O commit é uma sugestão, não foi executado no seu computador. Git não registra diretórios vazios.

## Decisões a validar

Quatro entidades; retirada de formas de pagamento; categorias apenas criar/consultar; CRUD completo de despesas e orçamentos; admin exclusivamente agregado; rotas separadas por perfil; profiles.id compartilhado com auth.users e role protegida; regras de unicidade, datas e categoria ativa; direção visual proposta. Cronograma ajustado à orientação mais recente (segunda base, quarta CRUD/entrega). Todas as propostas de negócio ficam sujeitas à aprovação do professor.

## Próxima etapa

Após OK, reler docs/ e specs/ e elaborar database/schema.sql comentado para revisão antes da execução no Supabase. Não avançar automaticamente.
