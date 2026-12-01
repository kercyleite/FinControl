# Etapa 8 — CRUD de orçamentos

Escopo: F13–F17, acompanhamento do limite na tela /orcamentos e alerta textual quando ultrapassado. Sem alteração de SQL, RLS, autenticação, dependências ou variáveis de ambiente. Painéis agregados reais ficam para a etapa 9.

## Arquivos e arquitetura

- `services/orcamentoService.js`: SELECT por mês/ano com paginação, INSERT, UPDATE e DELETE; filtro pelo usuário, retorno de dados ou throw error. A política RLS permanece a garantia de autorização.
- `services/validacaoOrcamento.js`: validação do mês, ano e limite; cálculo do gasto correspondente, saldo, percentual e tratamento de erros. Reutiliza normalizarValor e formatarCentavos da etapa 7.
- `components/FormularioOrcamento.jsx`: props e state; formulário único para criar e editar. Somente categorias ativas; campos preservados em falha da gravação. Ano de 1 a 9999 e mês de 1 a 12.
- `components/ListaOrcamentos.jsx`: lista de registros e ações; ProgressoOrcamento reutilizável no painel. Confirmação nativa de exclusão na página.
- `pages/Orcamentos.jsx`: useQuery para categorias, despesas e orçamentos. Chaves incluem ID do usuário e período; useMutation para salvar e excluir. Após sucesso, invalidateQueries por prefixo ['orcamentos', userId], inclusive quando mudar mês. Redireciona a listagem para o período salvo. Filtro da lista independente dos campos já digitados.
- `App.jsx`: troca página provisória pela página real dentro de RotaUsuario. `Painel.jsx`: atualiza texto do atalho.
- `tests/orcamentos.test.js`: 44 testes unitários de validação e cálculo.

## Regras do cálculo

Somar apenas despesas do mesmo usuário, categoria, mês e ano. Usar centavos inteiros (BigInt). Saldo = limite - gasto; percentual = gasto / limite × 100, exibido com uma casa decimal. Barra limitada visualmente a 100%, percentual textual não limitado. Se saldo negativo, alerta e saldo negativo; se zero, limite atingido; se positivo, disponível. O estado é decidido pelo saldo exato, não pelo percentual arredondado. Sem despesas e com consulta bem-sucedida, gasto zero. Se uma consulta falhar, mostrar erro e tentar novamente, não inferir saldo zero. Despesas sem orçamento não entram nessa comparação. Ultrapassar o limite não bloqueia despesas. Excluir orçamento não exclui despesas.

Duplicidade: restrição orcamento_mensal_unico existente em database/schema.sql; erro PostgreSQL 23505 traduzido na interface. O usuário pode definir outro limite para a mesma categoria em outro período. Edição para combinação já existente deve ser rejeitada.

## Testes no Windows (PowerShell, VS Code)

Extrair ZIP na raiz do projeto. Em `frontend`, executar `node --test`, depois `npm.cmd run dev`. Abrir /orcamentos com conta usuario. Usar categorias da etapa 6 e despesas da etapa 7. Selecionar o período real das despesas; se não houver lançamentos nesse mês, cadastrar alguns na página Despesas.

Exemplo isolado para uma categoria: gasto de R$ 200,00, limite de R$ 600,00 → saldo R$ 400,00 e 33,3%. Editar limite para R$ 200,00 → limite atingido, 100,0%; editar para R$ 100,00 → saldo −R$ 100,00, percentual 200,0%, barra cheia. Registrar mais uma despesa da mesma categoria e mês e conferir atualização ao retornar. Registrar despesa de outra categoria ou outro mês: não altera esse orçamento. Categoria sem despesas: zero somente após consulta bem-sucedida. Testar duplicidade no mesmo período, inclusive por edição; permitir outro mês. Testar limite negativo/zero, mês/ano inválido, conta sem categoria ativa, cancelamento e confirmação de exclusão (despesas permanecem), persistência F5, conta B sem registros da conta A, admin redirecionado para /admin, layout em 360px e 1440px e navegação com Tab. RLS: utilizar também database/testes_rls.sql conforme guia da etapa 1.

Para confirmar persistência no SQL Editor (consulta privilegiada não testa RLS):

```sql
SELECT o.user_id, c.nome AS categoria, o.mes, o.ano, o.valor_limite
FROM public.orcamentos o
JOIN public.categorias_despesas c
  ON c.id_categoria_despesa = o.id_categoria_despesa AND c.user_id = o.user_id
ORDER BY o.ano DESC, o.mes DESC, c.nome;
```

Parar servidor (Ctrl+C) e executar `npm.cmd run build`. A instalação offline do Impeccable retornou ENOTCACHED. Consultada documentação pública da skill; revisão estática manual, sem execução do setup ou auditoria automatizada. Rever tela com skill instalada localmente; conferir comandos existentes no SKILL.md. Build, navegador e Supabase real devem ser validados localmente. Os testes unitários não substituem testes reais de CRUD/RLS.

## Commit sugerido (raiz)

```powershell
 git check-ignore frontend/.env
 git status
 git add frontend/src frontend/tests/orcamentos.test.js docs/design.md docs/etapa8-orcamentos.md
 git --no-pager diff --cached --stat
 git commit -m "feat: implementa CRUD de orcamentos e acompanhamento de limites"
 git --no-pager log --oneline
```

Aguardar OK antes da etapa 9.
