# FinControl — Frontend

Leia `../docs/` e `../specs/` antes de modificar a aplicação. Consulte o [README principal](../README.md), o [guia de publicação](../docs/etapa12-publicacao.md) e as [correções de autenticação](../docs/etapa11.1-auth.md).

## Windows / PowerShell

Dentro de `frontend`, confirme `node -v` (Node.js 24 LTS recomendado; veja engines em package.json). Configure `.env` com base em `.env.example` sem sobrescrever o arquivo existente. Somente URL e Publishable key do Supabase; nunca credenciais administrativas.

Com `package-lock.json`, use `npm.cmd ci` para instalação limpa e reproduzível; se ausente, use `npm.cmd install` e versione o lockfile.

```powershell
node --test
npm.cmd run dev
```

Esperado: 239 testes unitários aprovados. Para compilar, pare o servidor e execute `npm.cmd run build`. Use `npm.cmd run preview` para conferir o build. Não publique com falhas bloqueadoras.

## Deploy

Vercel usa `frontend` como Root Directory, Vite como preset, `npm run build` e `dist` como saída. A configuração `vercel.json` resolve rotas SPA. Não inclua `.env` ou `dist` no Git. Informe as variáveis no painel da Vercel e configure as URLs autorizadas no Supabase. O ambiente de aula deve conter somente dados fictícios.
