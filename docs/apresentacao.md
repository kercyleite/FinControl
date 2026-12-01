# Roteiro de apresentação — FinControl

Duração sugerida: 5 minutos, ajustável ao tempo definido pelo professor. Utilize contas fictícias já preparadas e o domínio publicado depois de validá-lo. Evite mostrar credenciais, tokens ou dados pessoais.

| Tempo | Demonstração e fala sugerida |
|---|---|
| 0:00–0:40 | "O FinControl é uma aplicação de finanças pessoais que permite registrar gastos, organizar despesas por categoria e acompanhar limites mensais. O objetivo é simplificar o planejamento financeiro." Mostre a tela inicial. |
| 0:40–1:30 | "O usuário possui acesso apenas às suas informações. O cadastro cria um perfil comum automaticamente, enquanto a função administrativa é atribuída separadamente." Entre com usuário de teste e mostre categorias. |
| 1:30–2:30 | "Despesas e orçamentos possuem CRUD completo. O formulário de edição é o mesmo utilizado para cadastrar. A lista é atualizada após cada gravação." Cadastre uma despesa, edite seu valor e mostre o filtro. Demonstre confirmação de exclusão com um registro de teste. |
| 2:30–3:20 | "O orçamento estabelece um limite por categoria e período. O painel compara esse limite com as despesas reais, mostra saldo e alerta quando o limite é excedido." Use um orçamento de R$ 100 e despesas de R$ 120 no mesmo mês e categoria, em conta sem outras despesas nessa categoria. Mostre 120% e excesso de R$ 20. |
| 3:20–4:15 | "A aplicação possui dois perfis. O administrador vê somente as três contagens gerais. As rotas controlam a navegação e o RLS do Supabase protege os dados mesmo quando a API é chamada diretamente." Saia e entre como admin. Mostre redirecionamento ao tentar acessar /despesas. |
| 4:15–5:00 | "Utilizei React, Vite, Tailwind, React Router, TanStack Query e Supabase. Os services concentram a comunicação, o Context gerencia a sessão e as mutações invalidam o cache. O histórico Git registra a evolução e os testes verificam as regras de negócio." Mostre o repositório, a documentação e os resultados realmente executados. Encerre com o endereço publicado, caso confirmado. |

## Perguntas prováveis

- **Por que Supabase?** Autenticação, PostgreSQL e API de dados com RLS; evita um backend próprio no escopo da disciplina.
- **O que é RLS?** Políticas que restringem linhas e operações conforme usuário autenticado e perfil. Guards no React não substituem RLS.
- **Quais são as quatro tabelas?** profiles, categorias_despesas, despesas e orcamentos. profiles relaciona-se 1:N com os registros de negócio; categoria relaciona-se 1:N com despesas e orçamentos.
- **Onde estão os CRUDs?** Despesas e orçamentos; categorias têm apenas cadastro e consulta conforme escopo.
- **Como atualiza os dados?** useQuery consulta; useMutation grava e invalidateQueries solicita atualização.
- **Por que vercel.json?** Encaminha rotas internas para o index.html para o React Router resolver.
- **O saldo é o saldo bancário?** Não. É o saldo dos limites das categorias planejadas no período; despesas sem orçamento aparecem separadamente.
- **Quais testes foram feitos?** 239 unitários no ambiente de preparação; informe apenas resultados de integração, SQL, navegador e auditoria efetivamente executados no seu ambiente.

Se a internet falhar, use o preview local se disponível; o Supabase continua exigindo conexão para dados reais. Tenha prints anonimizados e evidências previamente capturadas como alternativa. Não simule aprovação de testes que não realizou.
