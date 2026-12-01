# Etapa 11.1 — Correções de autenticação

## Diagnóstico e escopo

Em 01/12/2026 o log de Auth registrou `email_address_invalid` (HTTP 400) em tentativa de cadastro com domínio de exemplo, seguido por HTTP 429 de causa específica não confirmada. O painel do Supabase mostrou mínimo de 6 caracteres e exigência de minúsculas, maiúsculas, dígitos e símbolos. O aluno relatou sucesso no cadastro após a correção de configuração/teste. A presente atualização previne erros equivalentes no formulário e melhora o feedback. Não altera configuração remota, SQL, trigger, RLS, roles, AuthContext, authService, rotas, dependências ou dados. Não força a confirmação de e-mail nem desativa proteções do servidor.

## Arquivos

- `frontend/src/services/validacaoAuth.js`: regras locais de cadastro. A constante MINIMO_SENHA espelha o painel observado; caso a política remota mude, atualizar a função e os testes. Os grupos ASCII e símbolos seguem a documentação do Supabase. A lista é uma orientação de requisitos, não um medidor de força. Preferir senhas únicas com 12+ caracteres. O servidor continua sendo a autoridade final.
- `frontend/src/components/FormularioAuth.jsx`: lista dinâmica, ajuda para e-mail, validação prévia ao cadastro, guarda síncrona com useRef contra envios concorrentes, mensagens sem instruções administrativas para o usuário final. Login não aplica novas regras de cadastro.
- `frontend/src/services/mensagensAuth.js`: mensagens específicas para email_address_invalid, email_address_not_authorized, weak_password, over_email_send_rate_limit, over_request_rate_limit, email_provider_disabled e fallback para 429 sem código. Não repassar dados internos de erros desconhecidos.
- `frontend/tests/auth.test.js`: 47 novos testes unitários. A checagem de domínios reservados é local e não comprova existência ou titularidade de endereços.
- `docs/design.md`: revisão de interface.

Referências oficiais:
- https://supabase.com/docs/guides/auth/password-security
- https://supabase.com/docs/guides/auth/debugging/error-codes
- https://github.com/pbakaus/impeccable/blob/main/.agent/skills/impeccable/SKILL.md

## Testar no Windows

Extraia o ZIP na raiz do projeto existente; preserve .git, .env, package-lock.json e eventuais evidências de homologação. Não execute SQL novamente. Se alterou design.md localmente, preserve suas anotações e incorpore apenas a seção 11.1.

```powershell
cd frontend
node --test
npm.cmd run dev
```

Esperado: 239 testes aprovados, zero falhas. Na URL informada pelo Vite, saia da conta e abra /cadastro. Preencha um nome, e-mail real sob seu controle ainda não cadastrado e senha inédita; não use as strings de teste como senha real. Primeiro experimente senhas que não atendam a um dos grupos e domínio example.com. Confirme que não há POST /auth/v1/signup para entradas rejeitadas localmente (DevTools > Network, filtro signup). Não tente provocar HTTP 429 na API real: seus códigos já são testados em memória. Com dados válidos, realize uma única tentativa, confira a sessão conforme a configuração de confirmação e o perfil role usuario no Supabase. Verifique login com conta já existente, senha incorreta, logout, F5 e largura de 360 px/desktop. Os requisitos não devem aparecer em /login. O checklist não substitui a política remota nem o RLS.

Interrompa o servidor e execute:

```powershell
npm.cmd run build
npm.cmd run preview
```

Teste a URL exibida pelo preview. Registre os resultados em docs/resultado-homologacao.md, preservando evidências anteriores. Acrescente esta correção e os resultados da regressão. Se já executou API e SQL da Etapa 11, não é necessário repetir toda a suíte somente por esta mudança de interface; confirme seus resultados. Se não executou, siga docs/etapa11-homologacao.md. Não publicar com falhas bloqueadoras.

## Resultado local e limitações

239 testes executados com sucesso (192 anteriores + 47 novos), zero falhas. Sintaxe e imports locais verificados estaticamente. Build tentado, mas Vite não está instalado no ambiente de preparação (`vite: not found`). Impeccable indisponível offline (`ENOTCACHED`); revisão manual estática, não audit automatizado. Teste real de cadastro, login e renderização da correção depende do computador e Supabase do aluno. Nenhum resultado de API/SQL foi inventado. Confirmar a configuração de e-mail antes do deploy real: para uso público, verificar titularidade e configurar SMTP adequado.

## Commit

Volte à raiz com `cd ..` se estiver em frontend. Se o commit da Etapa 11 ainda não foi feito, conclua-o primeiro conforme seu guia (sem incluir a correção no commit anterior). Depois:

```powershell
git check-ignore frontend/.env
git status
git add -- frontend/src/components/FormularioAuth.jsx frontend/src/services/validacaoAuth.js frontend/src/services/mensagensAuth.js frontend/tests/auth.test.js docs/design.md docs/etapa11.1-auth.md docs/resultado-homologacao.md
git --no-pager diff --cached --stat
git commit -m "fix: valida cadastro e diferencia erros de autenticacao"
git --no-pager log --oneline
```

Conceitos: funções puras, regex, formulários controlados, state derivado, map, feedback condicional, useRef, tratamento de erros e validação em camadas. Aguardar OK antes da Etapa 12.
