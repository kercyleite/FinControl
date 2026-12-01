# FinControl — Etapa 2 (frontend base)

Esta etapa prepara o ambiente, não implementa login, rotas protegidas, CRUD ou telas de negócio. Leia `../docs/` e `../specs/` antes de alterar o código. O banco da etapa 1 não precisa ser executado novamente.

## Windows / terminal PowerShell do VS Code

1. Instale Node.js 24 LTS pelo site https://nodejs.org/ (ou use `winget install --id OpenJS.NodeJS.LTS -e --source winget`). Reinicie o VS Code após instalar. Verifique `node -v` e `npm.cmd -v`. O sufixo `.cmd` evita bloqueio de scripts npm.ps1 no PowerShell. Use Node 24 LTS para as dependências atuais; Vite 7 exige no mínimo Node 20.19 ou 22.12 na respectiva linha.
2. A partir da raiz FinControl, execute `cd frontend` e `npm.cmd install`. O package-lock.json será criado localmente; preserve-o e versione-o. Depois, `npm.cmd ci` reproduz a instalação.
3. No Supabase, localize a Project URL em Connect ou nas configurações do projeto e a Publishable key em Settings > API Keys. Use a chave `sb_publishable_...`, nunca secret ou service_role.
4. Execute `Copy-Item .env.example .env` apenas se `.env` ainda não existir. Abra `.env` e preencha as duas variáveis. Salve.
5. Execute `npm.cmd run dev`. Abra o endereço informado pelo Vite, geralmente http://localhost:5173. Clique em Verificar configuração. A mensagem de sucesso indica apenas que o cliente foi inicializado, não que o banco está acessível. Reinicie Vite após editar `.env`.
6. Para testar a API real sem login, abra outro terminal na pasta `frontend` e execute:

```powershell
$url = ((Get-Content .env | Where-Object { $_ -match '^VITE_SUPABASE_URL=' } | Select-Object -First 1) -split '=', 2)[1].Trim().TrimEnd('/')
$chave = ((Get-Content .env | Where-Object { $_ -match '^VITE_SUPABASE_PUBLISHABLE_KEY=' } | Select-Object -First 1) -split '=', 2)[1].Trim()
(Invoke-WebRequest -UseBasicParsing -Uri "$url/auth/v1/settings" -Headers @{ apikey = $chave }).StatusCode
```

Esperado: 200. Isso verifica URL, chave pública e disponibilidade do Auth; não valida RLS nem login. O arquivo .env deve usar valores sem aspas, conforme exemplo. Para testar o banco real com autenticação, aguarde as etapas seguintes.

7. Pare o servidor com Ctrl+C e execute `npm.cmd run build`. Esperado: pasta `dist/` e build sem erros. Opcional: `npm.cmd run preview` para testar o build local.
8. Retorne à raiz (`cd ..`), execute `git check-ignore frontend/.env`, `git status --short`, `git add frontend`, `git diff --cached --stat`, `git status` e confirme que `.env`, `node_modules/` e `dist/` não estão no staging. Versione `.env.example` e `package-lock.json`. Commit: `git commit -m "feat: configura frontend React Vite Tailwind e Supabase"`.

## Conceitos

- Vite: servidor de desenvolvimento e build.
- React: componente App, state, evento onClick e renderização condicional.
- Tailwind v4: plugin Vite e tokens CSS em @theme.
- Services: cliente único do Supabase, isolado da interface; a chave pública não autoriza acesso a registros.
- QueryClientProvider: Context do TanStack Query com retry 1 para leituras e 0 para gravações. useQuery/useMutation e invalidateQueries virão nas etapas com dados remotos.
- BrowserRouter: provedor de navegação; rotas e guards virão na etapa 4.

Impeccable: a instalação e leitura de SKILL.md devem ocorrer antes da primeira tela de negócio (etapa 3), conforme a arquitetura. O App atual é um diagnóstico descartável, não uma tela definitiva. Não foi executada auditoria Impeccable nesta etapa.

## Validação técnica

Os arquivos foram preparados manualmente seguindo a configuração do Vite. O acesso ao npm não estava disponível no ambiente de geração, portanto não há package-lock.json gerado aqui e não foi possível instalar dependências, executar Vite ou confirmar o build. Faça os testes acima no Windows. Nenhuma credencial real foi incluída.
