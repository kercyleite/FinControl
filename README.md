# FinControl — Controle de despesas e orçamentos

Projeto individual da disciplina Desenvolvimento Front-end — Sistemas de Informação.

Status: funcionalidades implementadas até a Etapa 9, validadas pelo aluno. Etapa 10: revisão manual e polimento preparados; validação no navegador, build e Impeccable pendentes nesta entrega. GitHub e Vercel ficam para a Etapa 12.

## Objetivo e perfis

Usuário comum cadastra categorias, gerencia despesas e orçamentos e acompanha indicadores mensais. Administrador consulta somente contagens gerais, sem acesso a dados financeiros individuais. Quatro tabelas próprias, Supabase Auth e RLS.

## Stack

React + Vite + JavaScript, Tailwind v4 via @tailwindcss/vite, React Router DOM, TanStack Query, Supabase Auth/PostgreSQL/RLS, Git/GitHub e Vercel. Sem backend próprio, axios, Redux ou biblioteca de componentes prontos.

## Documentação (ler antes de codificar)

- [Visão](docs/visao.md) e [arquitetura](docs/arquitetura.md)
- [Funcionalidades](specs/funcionalidades.md), [modelo de dados](specs/modelo-dados.md), [permissões](specs/permissoes.md), [telas e rotas](specs/telas-rotas.md)
- [Direção visual](docs/design.md) e [auditoria manual da etapa 10](docs/etapa10-qualidade.md)
- [Guia do banco](database/GUIA.md)

## Executar localmente (Windows / PowerShell)

Configure um projeto Supabase novo conforme database/GUIA.md e execute schema.sql somente uma vez, antes de cadastrar usuários. Se já configurado, não repita. Configure somente Project URL e Publishable key em frontend/.env (modelo .env.example). Nunca coloque service_role, senha do banco ou chave secret no frontend. Confirmação de e-mail desativada apenas para testes de aula; reavaliar em produção.

Instale Node.js compatível (24 LTS recomendado), Git e dependências. Com lockfile existente, prefira `npm.cmd ci`; sem lockfile, `npm.cmd install`. Na raiz:

```powershell
cd frontend
node --test
npm.cmd run dev
```

Abra a URL informada pelo Vite. Após interromper o servidor com Ctrl+C, `npm.cmd run build` e, opcionalmente, `npm.cmd run preview`. Versione package-lock.json, nunca .env, dist ou node_modules.

## Testes

184 testes unitários na Etapa 10; não substituem testes de navegador e RLS real. Use contas comuns distintas e admin promovido manualmente. Consulte database/testes_rls.sql e docs/etapa10-qualidade.md. O professor valida as propostas e a entrega final.
