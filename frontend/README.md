# FinControl — Frontend

Leia `../docs/` e `../specs/` antes de alterar o código. React + Vite (JavaScript), Tailwind v4, React Router, TanStack Query e Supabase. Consulte `../README.md` e `../docs/etapa10-qualidade.md` para configuração, revisão e teste.

No Windows, no terminal PowerShell do VS Code, dentro de frontend:

```powershell
node -v
npm.cmd -v
```

Node.js 24 LTS recomendado. Com package-lock.json, use `npm.cmd ci`; sem ele, `npm.cmd install` e versione o lockfile. Configure `.env` a partir de `.env.example` apenas se não existir, com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` do seu projeto. Nunca use service_role ou chave secret.

```powershell
node --test
npm.cmd run dev
```

Abra o endereço indicado pelo Vite. Ctrl+C para parar; `npm.cmd run build` para compilar. `npm.cmd run preview` visualiza o build localmente. Em caso de erro no build, não publique.

A aplicação já possui login/cadastro, rotas por perfil, categorias, CRUDs, dashboards e estados de consulta. A Etapa 10 prepara polimento manual; testes de navegador, build e auditoria Impeccable permanecem a validar. Não é necessário repetir SQL em projeto já configurado. A segurança é garantida por RLS e não por esconder links.
