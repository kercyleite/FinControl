# Item 4 — Matriz de permissões e RLS

Status: proposta para validação do professor. Princípio: negar por padrão, liberar somente o necessário. RLS habilitada nas quatro tabelas públicas. O sistema tem dois perfis de negócio (`admin`, `usuario`) e também visitantes sem sessão, que não são um terceiro perfil.

| Entidade/recurso | Ação | Visitante | usuario | admin | Garantia no banco |
|---|---|---|---|---|---|
| profiles | SELECT | Não | Próprio | Próprio | id = auth.uid() |
| profiles | INSERT | Não | Não diretamente | Não diretamente | Trigger de cadastro, role fixa usuario; sem policy de INSERT para clientes |
| profiles | UPDATE | Não | Não | Não | Sem policy de UPDATE e sem privilégio de UPDATE ao cliente; promoção só via SQL administrativo |
| profiles | DELETE | Não | Não | Não | Sem policy de DELETE |
| categorias_despesas | SELECT | Não | Próprias | Não | user_id = auth.uid() e perfil usuario |
| categorias_despesas | INSERT | Não | Próprias, ativas | Não | WITH CHECK: dono autenticado, perfil usuario, ativo verdadeiro |
| categorias_despesas | UPDATE | Não | Não | Não | Sem policy de UPDATE |
| categorias_despesas | DELETE | Não | Não | Não | Sem policy de DELETE |
| despesas | SELECT | Não | Próprias | Não | USING: dono e perfil usuario |
| despesas | INSERT | Não | Próprias | Não | WITH CHECK: dono, perfil usuario e categoria própria ativa; FK composta |
| despesas | UPDATE | Não | Próprias | Não | USING para linha atual, WITH CHECK para nova linha; FK composta e categoria ativa |
| despesas | DELETE | Não | Próprias | Não | USING: dono e perfil usuario |
| orcamentos | SELECT | Não | Próprios | Não | USING: dono e perfil usuario |
| orcamentos | INSERT | Não | Próprios | Não | WITH CHECK: dono, perfil usuario e categoria própria ativa; FK composta |
| orcamentos | UPDATE | Não | Próprios | Não | USING e WITH CHECK; FK composta e categoria ativa |
| orcamentos | DELETE | Não | Próprios | Não | USING: dono e perfil usuario |
| indicadores administrativos (RPC) | EXECUTE | Não | Não | Sim | Função agregadora com verificação explícita de is_admin() antes da consulta; retorna só contagens |

## Estratégia de implementação (sem SQL nesta etapa)

- `is_admin()` será uma função SECURITY DEFINER que verifica a role do próprio usuário autenticado em profiles, sem recursão nas políticas. Fixar search_path seguro, qualificar schemas e limitar EXECUTE; não aceitar UUID arbitrário como argumento. Para verificar `usuario`, usar a role do perfil atual (consulta segura do próprio perfil); não tratar perfil ausente como usuário autorizado.
- As políticas se destinam a `authenticated`. Nenhuma política de acesso de dados para `anon`. Revisar também privilégios GRANT/REVOKE, especialmente em profiles e funções. RLS controla linhas; privilégios controlam operações.
- `USING` limita linhas existentes; `WITH CHECK` valida linhas inseridas ou resultantes de alteração. FK composta impede uso de categoria alheia, mesmo se a aplicação for burlada.
- `profiles` é somente leitura para clientes. Não oferecer endpoint que aceite alteração de role. Trigger atribui role fixa usuario, ignorando metadados de role.
- Admin não recebe SELECT global em tabelas financeiras. Uma RPC específica, proposta com SECURITY DEFINER, search_path fixo e autorização explícita, calcula as três contagens no banco. O dono da função deve ter permissão efetiva para agregar; revogar EXECUTE de PUBLIC/anon e conceder a authenticated, com checagem admin dentro da função. Não confundir concessão de EXECUTE com autorização de negócio.
- Não incluir service_role no frontend. A publishable key não substitui sessão nem políticas.
- Se uma categoria for inativada administrativamente fora da interface, a proposta simples é impedir novas gravações de despesas/orçamentos nela (inclusive edições que mantenham o vínculo), mantendo leitura e exclusão dos registros. Essa situação não ocorre no fluxo normal do MVP; validar se a regra for necessária.

## Testes mínimos de segurança

Usar três contas de teste distintas: A e B (usuario) e C (admin, promovida manualmente). Testar também uma sessão anônima. Utilizar chamadas pelo cliente autenticado para verificar RLS; SQL Editor privilegiado não simula a sessão comum.

| Teste | Resultado esperado |
|---|---|
| A cria categoria, despesa e orçamento válidos | Sucesso |
| B lista registros próprios após A criar dados | Nenhum dado de A aparece |
| B tenta buscar ID de despesa de A | Nenhum registro retornado |
| B tenta atualizar/excluir ID de A | Nenhuma alteração; pode resultar em zero linhas ou erro, conforme operação |
| B cria despesa/orçamento com categoria de A | Rejeitado |
| A envia user_id de B ao inserir/alterar | Rejeitado |
| A tenta trocar a própria role | Rejeitado |
| Cadastro envia metadado role admin | Perfil criado como usuario |
| C tenta listar ou gravar registros financeiros individuais | Não obtém dados; nenhuma gravação permitida |
| C consulta RPC de indicadores | Somente contagens |
| A, B ou anônimo chamam RPC de indicadores | Acesso negado |
| Anônimo consulta tabela ou tenta escrever | Sem acesso aos dados |

Esconder um link ou proteger uma rota não protege o dado. Quem protege o dado é o banco, por RLS, privilégios e validação das funções.
