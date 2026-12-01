# Etapa 6 — Categorias de despesas

## Escopo e arquivos

Atende F06 e F07: cadastro e consulta de categorias próprias por usuário comum. O modelo e a matriz de permissões não mudaram. Não oferecer edição, exclusão nem desativação. A descrição é opcional; o nome é obrigatório, com até 80 caracteres, e os espaços externos são removidos. O nome é único por usuário, com comparação exata (sem conversão para minúsculas). Novos registros nascem ativos.

Extraia o ZIP na raiz do FinControl existente. Preserve `.git`, `.env`, `package-lock.json`, dependências e banco. Não execute o schema novamente. Nenhuma dependência nova.

- `frontend/src/services/categoriaService.js`: lista, insere e retorna dados ou lança erro; chave de cache por conta e cancelamento de leitura.
- `frontend/src/services/validacaoCategoria.js`: validação e normalização compartilhadas, mensagens amigáveis.
- `frontend/src/components/FormularioCategoria.jsx`: formulário controlado; props para a mutação, envio, erros e sucesso; campos preservados em falha.
- `frontend/src/pages/Categorias.jsx`: useQuery, useMutation, invalidateQueries, listagem com map e EstadoDados. Ao trocar de conta, o formulário é remontado com uma key diferente.
- `frontend/src/App.jsx`: substitui somente a página provisória de /categorias pela tela real, mantendo as proteções.
- `frontend/src/pages/Painel.jsx`: atualiza a instrução junto aos atalhos.
- `frontend/tests/categorias.test.js`: 12 testes unitários.
- `docs/design.md`: direção e revisão manual.

## Entender o fluxo

A página consulta com `useQuery({ queryKey: ['categorias', userId], queryFn: ... })`. O service filtra `user_id` e ordena por nome. A mutação usa `mutateAsync`, aguarda INSERT confirmado e invalida a chave de consulta. A lista é recarregada pelo TanStack Query. O estado de sucesso do formulário representa a confirmação da gravação, não uma simulação. O formulário não chama o Supabase diretamente.

O RLS verifica o dono, role usuario e ativo verdadeiro; o banco aplica UNIQUE(user_id, nome). O código 23505 é traduzido como nome duplicado. A chave de consulta e o filtro não substituem o RLS. Nenhuma função de edição/exclusão foi adicionada. A lista usa a consulta simples do MVP, sujeita ao limite de linhas da Data API; paginação fica fora do escopo acadêmico inicial.

## Testar no Windows (PowerShell, a partir da raiz)

```powershell
cd frontend
node --test tests/rotas.test.js tests/estados.test.js tests/categorias.test.js
npm.cmd run dev
```

Resultado unitário: 58 aprovados (40 rotas, 6 estados e 12 categorias); sintaxe JS/JSX e imports locais verificados. Os testes unitários não acessam Supabase e não certificam a RLS real.

| Cenário | Resultado esperado |
|---|---|
| Usuário A abre /categorias, sem registros | Estado vazio e formulário disponível |
| A cadastra `Alimentação`, descrição `Compras de mercado` | Sucesso; categoria ativa aparece na lista |
| A cadastra `Transporte` sem descrição | Sucesso; lista informa Sem descrição |
| A tenta cadastrar ` Alimentação ` | Mensagem de duplicidade; formulário conserva campos |
| A envia espaços ou nome com 81 caracteres | Validação local, nenhuma gravação |
| A pressiona F5 | Categorias persistem no banco |
| A sai e B entra | B não visualiza registros de A |
| B cadastra Alimentação | Permitido, pois unicidade é por usuário |
| Admin tenta acessar /categorias | Redirecionado a /admin |
| Visitante abre /categorias | Redirecionado a /login |
| Bloquear temporariamente requisições à API REST em DevTools e recarregar /categorias com sessão/perfil já carregados (bloquear apenas a URL de categorias) | Erro de consulta e botão Tentar novamente; desbloquear e tentar novamente |
| Simular erro de INSERT sem alterar RLS (por exemplo, duplicidade) | Mensagem clara; nenhum sucesso indevido; campos preservados |
| Larguras 360 e 1440 px | Formulário acima da lista no celular e à esquerda em telas largas; sem rolagem horizontal |

Para confirmar os registros, SQL Editor privilegiado:

```sql
SELECT user_id, nome, descricao, ativo
FROM public.categorias_despesas
ORDER BY user_id, nome;
```

O SQL Editor como postgres não comprova RLS. Os testes de segurança da etapa 1 devem continuar válidos. Não enfraqueça políticas para corrigir problemas da interface.

## Revisão de qualidade

A instalação offline da skill Impeccable falhou (ENOTCACHED). Consultado SKILL.md público e referências de new-work/craft-floor. O contexto automático e a revisão da tela renderizada não foram executados. Revisão estática manual: layout herdado, formulários com labels, status textual, foco visível, adaptação para telas estreitas e mensagens de erro/sucesso. No agente local compatível, siga a versão instalada e revise /categorias; registre o resultado em docs/design.md. Não execute /impeccable no PowerShell como comando nativo. A auditoria e o polimento final continuam na etapa 10. Build e integração real ainda precisam ser testados no computador do aluno.

## Compilar e versionar

Interrompa Vite (Ctrl+C), ainda em frontend:

```powershell
npm.cmd run build
cd ..
git check-ignore frontend/.env
git status
git add frontend/src frontend/tests/categorias.test.js docs/design.md docs/etapa6-categorias.md
git --no-pager diff --cached --stat
git status
git commit -m "feat: implementa cadastro e consulta de categorias"
git --no-pager log --oneline
```

Sétimo commit sugerido; conferir se .env, dist e node_modules não estão preparados. Conceitos: props, state, eventos, formulário controlado, listas, Context, services, useQuery, useMutation, invalidateQueries, RLS, feedback visual e testes. Próxima etapa: CRUD de despesas, somente após validação.
