# Etapa 12 — Publicação e entrega

Objetivo: publicar a aplicação já validada, preservando histórico, regras de negócio e banco existentes. Nenhuma alteração no SQL, RLS, autenticação ou dependências. Foi adicionada a configuração SPA da Vercel e atualizada a documentação. Não crie outro projeto Supabase nem reinicialize o Git.

## 1. Pré-requisitos e homologação

Confirme a conclusão dos testes de API (34 verificações), SQL RLS, 23 histórias, testes complementares e regressão 11.1 em `resultado-homologacao.md`. Não sobrescreva suas evidências anteriores. Se algo não foi executado, registre pendente e execute conforme `etapa11-homologacao.md`. Não publique com falhas bloqueadoras. Registre também a execução ou o impedimento do Impeccable.

PowerShell na raiz:

```powershell
cd frontend
node -v
npm.cmd -v
Test-Path package-lock.json
node --test
npm.cmd run build
npm.cmd run preview
```

Esperado: 239 testes, build sem erros. Se o lockfile estiver ausente, execute `npm.cmd install` antes e versione-o. Pare o preview com Ctrl+C; retorne à raiz com `cd ..`. Se desejar instalação limpa, use `npm.cmd ci` com lockfile. Não recrie o `.env` se ele já existe.

## 2. Conferência Git antes do envio

```powershell
git status
git --no-pager log --oneline
git check-ignore frontend/.env
git ls-files frontend/package-lock.json
```

Confirme que commits anteriores foram registrados. O lockfile deve existir e ser versionado. Verifique arquivos rastreados e todo o histórico (nomes de arquivo, não conteúdo):

```powershell
$padrao = '(^|/)(\.env($|\.)|node_modules/|dist/|\.vercel/)|\.log$|(^|/)relatorio-impeccable\.json$'
git ls-files | Where-Object { $_ -match $padrao -and $_ -notmatch '(^|/)\.env\.example$' }
git --no-pager log --all --format= --name-only | Sort-Object -Unique | Where-Object { $_ -match $padrao -and $_ -notmatch '(^|/)\.env\.example$' }
```

Esperado: nenhuma saída. Esses comandos não detectam todos os segredos em outros arquivos: inspecione também documentação, scripts, alterações e evidências. Não inclua e-mails reais, senhas, tokens, chaves privadas, dumps ou prints com dados pessoais. Se um segredo foi commitado, não faça push; revogue/rotacione a credencial e saneie o histórico com orientação. `.gitignore` não retira arquivos já rastreados nem apaga histórico. A chave publicável é destinada ao cliente, mas `.env` não deve ser enviado.

```powershell
git add -- .gitignore README.md frontend/README.md frontend/vercel.json frontend/package-lock.json docs/etapa12-publicacao.md docs/entrega-final.md docs/apresentacao.md
git --no-pager diff --cached --stat
git status
git commit -m "chore: prepara publicacao do FinControl na Vercel"
```

Não inclua alterações não revisadas. Se relatório foi preenchido e ainda não commitado, revise e registre separadamente ou junto à entrega.

## 3. GitHub

Em https://github.com/new, crie `FinControl`, de preferência privado durante a homologação. Não inicialize README, licença ou gitignore, pois o projeto local já tem histórico. Se o professor exigir público, torne visível somente após revisão; caso contrário, conceda acesso ao professor. Copie a URL HTTPS real do repositório vazio.

```powershell
git branch --show-current
git remote -v
```

Se a branch atual for a branch principal planejada e ainda não se chamar main, `git branch -M main`. Se não existir origin, execute `git remote add origin https://github.com/SEU-USUARIO/FinControl.git` substituindo pela URL copiada. Se origin existir, confira se aponta para o repositório pretendido; não sobrescreva outro remoto por engano. Autentique pelo navegador/Git Credential Manager se solicitado. Não cole senha ou token no comando.

```powershell
git push -u origin main
```

Confira arquivos e histórico no site. Não use `--force` para contornar erros. Em caso de rejeição por divergência, analise o remoto antes de prosseguir.

## 4. Vercel

Em https://vercel.com/new, conecte a conta GitHub, autorize acesso ao repositório e importe FinControl. Projeto acadêmico pessoal: escolha o plano adequado (Hobby se elegível). Configuração:

| Campo | Valor |
|---|---|
| Framework Preset | Vite |
| Root Directory | frontend |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | padrão automático (npm com package-lock.json) |
| Node.js | versão suportada compatível com engines; o intervalo >=22.12.0 pode selecionar a versão mais recente na Vercel |
| Production Branch | main |

Não use `npm.cmd` na Vercel (Linux). Não é preciso backend próprio ou banco adicional. Se houver incompatibilidade de Node, fixe uma versão compatível testada, sincronize package-lock.json e faça novo commit. `frontend/vercel.json` encaminha rotas SPA para index.html, permitindo F5 e acessos diretos; React Router continua responsável pela autorização e 404 da interface.

Antes de Deploy, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os mesmos valores do seu frontend/.env, sem aspas ou caminhos adicionais. Selecione Production; use Preview apenas se também desejar testar previews com um ambiente de dados apropriado. As variáveis VITE_ são incorporadas no build e visíveis ao navegador. Nunca use service_role, sb_secret_ ou senha do banco. Se modificar variáveis depois do deploy, faça Redeploy.

Após o build, copie o domínio estável de produção informado em Domains. Não invente a URL.

## 5. Supabase Auth

Authentication > URL Configuration: Site URL = domínio HTTPS de produção real (ex.: https://SEU-DOMINIO.vercel.app); Redirect URLs = esse endereço exato (raiz), e http://localhost:5173/ se ainda usar o ambiente local. Mantenha URLs adicionais somente quando necessárias; evite curingas amplos. A URL padrão do cadastro é Site URL (o serviço atual não envia emailRedirectTo). Em caso de domínio diferente, atualize a configuração. Não confunda Site URL com URL da API.

Para demonstração acadêmica, mantenha o ambiente já homologado com dados fictícios e confirmação desativada se necessário. Isso não comprova titularidade; não é configuração adequada para usuários reais. Para lançamento público real, habilite confirmação, configure SMTP próprio, teste entrega e redirecionamento, revise limites, CAPTCHA e políticas de produção. A aplicação não implementa recuperação de senha personalizada. Não use dados financeiros reais durante a avaliação.

## 6. Testes no domínio publicado

Abra a URL em janela anônima. Marque os itens em `entrega-final.md` somente depois de executar. Verifique cadastro válido com e-mail próprio ainda não cadastrado, login/logout, perfil usuario, categorias, CRUDs, cálculos, filtro, admin, isolamento, estados de erro, responsividade. Teste F5 e URL direta em /despesas e /admin conforme o perfil; página inexistente deve renderizar a 404 do React. O status HTTP pode ser 200 no fallback SPA, o que é esperado. Verifique que visitante não obtém conteúdo privado. Não provoque 429 propositalmente. Use dados fictícios.

## 7. Entrega

Preencha os links reais, evidências e estado em `entrega-final.md`, atualize `resultado-homologacao.md` apenas conforme testes realizados. Adicione URL pública ao README se desejado. Faça um commit documental após os resultados e `git push`; Vercel pode gerar nova implantação automaticamente. Confirme o deploy final como Ready e reteste a URL. Envie ao professor os dois links, roteiro e evidências, sem senhas no repositório. Compartilhe eventual conta demo por canal privado autorizado.

## Resultado no ambiente de preparação

239 testes unitários executados, 0 falhas. Configuração JSON validada localmente. Sem credenciais do GitHub/Vercel/Supabase do aluno; deploy, build completo e testes em domínio publicado não executados aqui. Impeccable automatizado não comprovado. Não declare publicação ou homologação como concluída até confirmar resultados reais.

## Referências oficiais

- https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
- https://vercel.com/docs/frameworks/frontend/vite
- https://vercel.com/docs/builds/configure-a-build
- https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
- https://vercel.com/docs/environment-variables/managing-environment-variables
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/security/production-checklist
