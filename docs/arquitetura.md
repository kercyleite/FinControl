# Item 6 — Arquitetura e organização

Status: proposta para validação. Stack fixada pelas instruções da disciplina; sem Redux, axios, biblioteca de componentes prontos, TypeScript ou backend próprio.

## Estrutura planejada

```text
FinControl/
├── docs/
│   ├── visao.md
│   ├── arquitetura.md
│   └── design.md
├── specs/
│   ├── funcionalidades.md
│   ├── modelo-dados.md
│   ├── permissoes.md
│   └── telas-rotas.md
├── database/
│   └── schema.sql           (etapa 1)
├── frontend/
│   ├── .env                 (local, não versionado)
│   ├── .env.example          (etapa 2, sem segredos)
│   ├── vite.config.js
│   ├── vercel.json           (publicação)
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── contexts/
│       ├── services/
│       ├── routes/
│       ├── App.jsx
│       └── main.jsx
├── .gitignore
└── README.md
```

Nesta etapa apenas documentação e diretórios vazios são entregues. Arquivos de implementação serão criados nas respectivas etapas; não há schema.sql ou JSX de exemplo executável. Git não registra diretórios vazios; serão preenchidos nas próximas etapas.

## Responsabilidades

| Camada | Responsabilidade |
|---|---|
| components | Layout, botão, campo, estados de consulta, formulários reutilizáveis e confirmação de exclusão |
| pages | Telas, eventos, chamadas useQuery/useMutation e composição de componentes |
| contexts | AuthContext: sessão, perfil, inicialização, entrar, cadastrar, sair |
| services | Cliente Supabase único e funções de autenticação/consulta/gravação por domínio; retornam dados ou lançam erros |
| routes | RotaPrivada, RotaAdmin e proteção equivalente para usuario |
| App.jsx | Declaração das rotas e layouts |
| main.jsx | Inicialização React, QueryClientProvider, Router e AuthProvider |
| database | schema.sql comentado, tabelas, restrições, trigger, políticas e funções |

Fluxo de dados: página/componente → hook TanStack Query (quando houver dados remotos) → função em services → Supabase Auth/PostgreSQL → RLS e restrições → resposta → interface. AuthContext usa funções de services, não acesso direto ao cliente Supabase. A inscrição em onAuthStateChange terá cleanup; a busca do perfil ocorre fora do callback síncrono de autenticação, para evitar bloqueios. Proteger contra resultado obsoleto na troca de sessão. Manter AuthContext e cache de consultas coerentes.

## Frontend

React + Vite em JavaScript; Tailwind CSS v4 com @tailwindcss/vite; react-router-dom; @tanstack/react-query; @supabase/supabase-js. Sem instalação nesta etapa. Configurar QueryClient com retry: 1; chaves de consulta incluem ID do usuário quando houver dados privados e parâmetros quando houver filtros. Gravações usam useMutation e invalidateQueries após sucesso. Limpar cache privado ao trocar usuário ou sair. Formulários controlados, componente único para criar/editar, confirmação de exclusão, feedback visual e acessibilidade.

## Configuração e segurança

`.env` contém apenas VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY. Nunca colocar service_role no frontend, no Git ou em arquivos de exemplo. A publishable key identifica o projeto, não substitui autorização. Revisar docs/ e specs/ antes de codificar. schema.sql será explicado antes de execução no SQL Editor. Desativar confirmação de e-mail somente no ambiente de aula, para evitar limite de envio; reavaliar para produção real. Primeiro admin promovido manualmente.

## Sequência de etapas

| Aula | Etapa | Resultado |
|---|---|---|
| SEG | 1 Banco | SQL comentado e testes de integridade/RLS |
| SEG | 2 Frontend base | Vite, React, Tailwind, cliente Supabase e QueryClient |
| SEG | 3 Auth | Cadastro, login, logout e AuthContext |
| SEG | 4 Rotas | Guards, 404 e navegação conforme perfil |
| SEG | 5 Layout | Identidade visual, estrutura responsiva e shells dos painéis |
| QUA | 6 Categorias | Cadastro e consulta |
| QUA | 7 Despesas | CRUD e filtros |
| QUA | 8 Orçamentos | CRUD e validações |
| QUA | 9 Painéis | Indicadores pessoais e RPC administrativa |
| QUA | 10 Qualidade | Estados, acessibilidade, auditoria/polimento Impeccable |
| QUA | 11 Testes | Testes entre contas, responsividade e build |
| QUA | 12 Entrega | GitHub, Vercel e teste do domínio publicado |

Impeccable deve ser instalado e lido antes da criação da primeira tela (etapa 3); revisar cada tela ao criá-la, inclusive na segunda, e auditar na etapa 10. Usar apenas comandos confirmados no SKILL.md instalado. A configuração/instalação não foi executada nesta etapa.

Ao terminar cada etapa: informar alterações, conceito, teste e commit sugerido; aguardar OK. A duração de duas aulas é uma meta, não uma garantia; priorizar o MVP.

## Git e deploy

Um commit por etapa. Antes do primeiro commit, revisar git status. `.gitignore` protege node_modules, dist e .env (inclusive variantes locais), sem ignorar .env.example. Publicar no GitHub e Vercel: Root Directory frontend, preset Vite, configurar as duas variáveis VITE_ no painel e criar vercel.json com rewrite das rotas para /index.html. Testar F5 em rota interna. Após deploy, cadastrar domínio em Site URL e Redirect URLs do Supabase Auth. Não há repositório remoto ou deploy criado nesta etapa.
