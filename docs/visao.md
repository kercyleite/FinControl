# FinControl — Visão do projeto

Status: proposta para validação do professor. Nenhum código de aplicação foi implementado.

## Ideia, problema e público

Aplicação web individual de controle financeiro pessoal. Problema: a dificuldade de organizar despesas e acompanhar limites mensais prejudica o planejamento financeiro. Público: pessoas que desejam organizar gastos pessoais, especialmente estudantes e trabalhadores.

## Perfis

- `usuario`: registra despesas próprias, cadastra e consulta categorias próprias e gerencia orçamentos próprios. Acompanha indicadores pessoais por mês e categoria.
- `admin`: consulta indicadores gerais da plataforma (quantidade de usuários comuns, despesas e orçamentos); não consulta registros financeiros individuais nem os modifica.

## Escopo mínimo (duas aulas)

Quatro entidades próprias: `profiles`, `categorias_despesas`, `despesas` e `orcamentos`. Dois CRUDs completos: despesas e orçamentos. Categorias: criação e consulta apenas. Cadastro, login, logout, navegação protegida e painéis simples. Banco real, persistente, com RLS. Publicação na Vercel e versionamento no GitHub.

Fora do escopo: receitas, investimentos, integração bancária, cartão de crédito, parcelas, recorrência, exportação, notificações, compartilhamento de contas, recuperação de senha personalizada, aplicativo nativo e formas de pagamento. A exclusão de formas de pagamento é uma proposta de simplificação a validar, pois a entidade original não tinha relação com despesas.

## Critérios de sucesso

Um usuário consegue criar conta, entrar, criar categoria, cadastrar/editar/excluir despesa e orçamento e comparar gastos com limites. Um segundo usuário não consegue acessar ou modificar os dados do primeiro, nem por chamadas diretas à API. O administrador vê somente contagens agregadas e não consegue editar dados financeiros. O sistema funciona em celular e desktop e nas rotas internas após recarregar a página publicada.

## Resumo para apresentação

O FinControl ajuda a organizar gastos pessoais.
O usuário registra despesas e define limites mensais por categoria.
O administrador consulta apenas indicadores gerais.
React oferece a interface e Supabase autentica e guarda os dados com segurança.
O projeto demonstra componentes, formulários, consultas, rotas e controle de acesso.
