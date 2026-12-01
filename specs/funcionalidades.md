# Histórias de usuário e escopo

Status: proposta para validação. SEG = segunda-feira; QUA = quarta-feira. A divisão abaixo segue a orientação mais recente: segunda é a base, quarta é o CRUD e a entrega.

| ID | Aula | História |
|---|---|---|
| F01 | [SEG] | Como usuario, quero criar uma conta, para acessar o sistema. |
| F02 | [SEG] | Como usuario, quero entrar, para acessar minhas informações. |
| F03 | [SEG] | Como usuario, quero sair, para proteger minha conta. |
| F04 | [SEG] | Como admin, quero acessar uma área exclusiva, para separar as funções administrativas. |
| F05 | [SEG] | Como usuario, quero que meus dados sejam privados, para impedir acesso por outras pessoas. |
| F06 | [QUA] | Como usuario, quero cadastrar categorias, para organizar gastos. |
| F07 | [QUA] | Como usuario, quero consultar categorias, para classificar despesas e orçamentos. |
| F08 | [QUA] | Como usuario, quero cadastrar uma despesa, para registrar gastos. |
| F09 | [QUA] | Como usuario, quero consultar minhas despesas, para conhecer meu histórico. |
| F10 | [QUA] | Como usuario, quero editar uma despesa, para corrigir dados. |
| F11 | [QUA] | Como usuario, quero excluir uma despesa, para remover registros indevidos. |
| F12 | [QUA] | Como usuario, quero filtrar despesas por mês e categoria, para facilitar consultas. |
| F13 | [QUA] | Como usuario, quero cadastrar um orçamento mensal por categoria, para planejar gastos. |
| F14 | [QUA] | Como usuario, quero consultar orçamentos, para acompanhar meu planejamento. |
| F15 | [QUA] | Como usuario, quero editar um orçamento, para ajustar limites. |
| F16 | [QUA] | Como usuario, quero excluir um orçamento, para remover planejamentos desnecessários. |
| F17 | [QUA] | Como usuario, quero ver quanto do orçamento utilizei, para acompanhar limites. |
| F18 | [QUA] | Como usuario, quero ver o total de despesas do mês, para conhecer meus gastos. |
| F19 | [QUA] | Como usuario, quero ver os gastos por categoria, para identificar onde gasto mais. |
| F20 | [QUA] | Como usuario, quero ver alertas de limite ultrapassado, para controlar despesas. |
| F21 | [QUA] | Como admin, quero consultar a quantidade de usuários comuns, para acompanhar a utilização. |
| F22 | [QUA] | Como admin, quero consultar a quantidade de despesas registradas, para acompanhar a utilização. |
| F23 | [QUA] | Como admin, quero consultar a quantidade de orçamentos registrados, para acompanhar a utilização. |

## Regras e aceitação

- Cadastro requer nome, e-mail e senha. A role nasce `usuario` por regra do banco; não existe escolha de role na interface. Login/logout atendem os dois perfis. Promoção do primeiro admin é manual, pelo SQL Editor.
- Categoria: nome obrigatório e único por usuário (proposta: comparação exata após remover espaços externos; sem tratamento especial de maiúsculas/minúsculas nesta versão). Descrição opcional. `ativo` nasce verdadeiro; sem editar, desativar ou excluir pela interface nesta versão.
- Despesa: categoria própria ativa, descrição, valor positivo e data válida. Edição usa o mesmo formulário do cadastro. Exclusão exige confirmação. Data futura não é proibida nesta proposta.
- Orçamento: categoria própria ativa, limite positivo, mês de 1 a 12 e ano positivo (proposta de faixa 1–9999, compatível com exibição de ano com até quatro dígitos). Uma combinação usuário + categoria + mês + ano só pode existir uma vez. Edição reutiliza formulário; exclusão exige confirmação.
- Painel: somar despesas do período escolhido; comparar despesas da mesma categoria e período com seu orçamento. Percentual = gasto / limite × 100. Saldo do orçamento = limite − gasto. Sem orçamento, exibir “Sem limite definido”. Ultrapassar limite não bloqueia despesas. Não somar despesas sem orçamento ao cálculo do saldo de orçamentos; o total de despesas do mês inclui todas as categorias.
- Admin: somente contagens de usuários comuns, despesas e orçamentos; sem nomes, e-mails, valores ou linhas de outras contas. Sem cadastro/edição/exclusão de usuários pelo painel.
- Telas de dados: loading, erro com “Tentar novamente”, vazio e sucesso. Após mutações, invalidar consultas relacionadas. Mensagens compreensíveis, confirmação antes de excluir.

## Prioridade de entrega

Priorizar autenticação, segurança, dois CRUDs, painel com totais simples, responsividade e deploy. Sem gráficos complexos nem bibliotecas de componentes. Filtros e indicadores devem ser simples e utilizar dados reais.
