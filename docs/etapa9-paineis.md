# Etapa 9 — Painéis financeiros

## Entrega

- `/painel`: mês/ano, despesas totais, limites planejados, saldo dos orçamentos, gastos sem orçamento, distribuição por categoria e progresso de cada limite, com alertas. Atalhos para as páginas existentes.
- `/admin`: somente três contagens retornadas pela RPC `indicadores_admin()` existente no schema SQL. Não consulta registros de outros usuários pelo frontend.
- Reutiliza `useQuery`, chaves de cache existentes, `EstadoDados`, `CabecalhoPagina` e `ProgressoOrcamento`. Não há nova gravação nesta etapa. As mutações já existentes invalidam as mesmas chaves.
- `categoriaService.js`: leitura paginada para não truncar os nomes de categorias acima do limite da API. Mantidas assinatura, ordenação, chave e permissões.

## Regras

Totais em centavos inteiros (BigInt). Despesas do mês incluem todas as categorias. Saldo dos orçamentos = soma dos limites menos gastos das categorias com limite naquele mês. Não deduzir gastos de categorias sem orçamento desse saldo. Sem orçamento, o saldo é não aplicável ("Sem limite definido"), não zero. Gastos sem orçamento ficam visíveis separadamente. Um saldo total positivo não anula um alerta por categoria. Sem dados, apresentar zero nas contagens e orientação de estado vazio; falha de qualquer fonte não vira zero.

O filtro inicial usa a data local. Não se criam tabelas adicionais, políticas ou dependências. Segurança continua no banco, não nas rotas. Admin conta usuários comuns, não administradores; contagens de despesas e orçamentos abrangem toda a plataforma, conforme a RPC.

## Instalação e teste no Windows

Extrair o ZIP na raiz do FinControl, preservando .env, .git e demais arquivos. No PowerShell:

```powershell
cd frontend
node --test
npm.cmd run dev
```

1. Login com usuário comum; acessar `/painel`, conferir o período e as despesas. Selecione o mês usado nas etapas anteriores.
2. Para um mês de teste sem outros registros: Alimentação: despesa R$ 200, limite R$ 600; Transporte: despesa R$ 150, limite R$ 100; Educação: despesa R$ 350, sem limite. Esperado: despesas R$ 700; limites R$ 700; saldo dos orçamentos R$ 350; gastos sem orçamento R$ 350; alerta Transporte excedeu R$ 50. Se já há outros dados nesse mês, os resultados serão diferentes; não exclua registros reais para fazer o teste.
3. Edite uma despesa ou orçamento, retorne ao painel e confira os totais. Alterne períodos; use F5. Teste um mês vazio e uma conta sem orçamento.
4. Em uma conta de teste, verifique o estado de falha da API em navegador offline (a consulta pode pausar enquanto offline; ao voltar online, tente novamente). Confira que não aparece resumo fictício em caso de erro. Teste tela estreita e navegação por teclado.
5. Alterne contas e confirme o isolamento. Faça login como admin: somente três contagens; compare com SQL abaixo. Tente acessar `/admin` como usuário e `/painel` como admin.
6. Teste a autorização no banco usando `database/testes_rls.sql` conforme o GUIA da etapa 1. SQL Editor como postgres ignora RLS; conferir contagens como postgres não comprova segurança.

```sql
SELECT
  (SELECT count(*) FROM public.profiles WHERE role = 'usuario') AS total_usuarios,
  (SELECT count(*) FROM public.despesas) AS total_despesas,
  (SELECT count(*) FROM public.orcamentos) AS total_orcamentos;
```

Interromper o servidor com Ctrl+C, executar `npm.cmd run build`. Depois voltar à raiz e versionar:

```powershell
cd ..
git check-ignore frontend/.env
git status
git add frontend/src frontend/tests/indicadores.test.js docs/design.md docs/etapa9-paineis.md
git --no-pager diff --cached --stat
git status
git commit -m "feat: integra paineis financeiros e indicadores administrativos"
git --no-pager log --oneline
```

## Verificações realizadas

178 testes unitários aprovados (142 anteriores + 36 novos). Análise sintática e imports relativos de 55 arquivos JS/JSX sem erros. Testes não acessam o Supabase real. Dependências do frontend ausentes no ambiente de criação; build e execução em navegador não realizados. Impeccable não instalado: tentativa offline ENOTCACHED. Revisão estática manual com base na documentação visual e nas orientações públicas. Auditoria automatizada pendente para etapa 10; não declarar como concluída.

## Conceitos da disciplina

Props (Indicador, DistribuicaoDespesas, ProgressoOrcamento), state e eventos (período), Context (identidade), useQuery (consultas paralelas/cache), services (API e RPC), listas/map, renderização condicional e RLS (isolamento). Não há useMutation no painel porque é de leitura. Nenhum backend próprio.
