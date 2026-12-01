# Etapa 7 — CRUD de despesas

Implementa F08 a F12 em specs/funcionalidades.md. Não altera schema, RLS, autenticação, dependências ou .env. Usuário comum gerencia as próprias despesas. Admin continua restrito à área de indicadores.

## Arquivos

- `frontend/src/services/validacaoDespesa.js`: validação, moeda, datas, intervalo mensal, soma em centavos e mensagens de erro. Funções puras reaproveitáveis.
- `frontend/src/services/despesaService.js`: SELECT, INSERT, UPDATE, DELETE. Consultas com filtro por dono, mês e categoria; busca em blocos de 500 com contagem exata para evitar total parcial pelo limite da API. A API não fornece snapshot único entre páginas: alterações simultâneas podem alterar o resultado até a próxima consulta. As gravações exigem retorno de uma única linha, impedindo falso sucesso de UPDATE/DELETE sem linhas atingidas.
- `frontend/src/components/FormularioDespesa.jsx`: mesmo formulário controlado para criar e editar, somente categorias ativas; em erro de gravação conserva os campos.
- `frontend/src/components/ListaDespesas.jsx`: lista responsiva e ações Editar/Excluir por props.
- `frontend/src/pages/Despesas.jsx`: useQuery/useMutation, filtros, estado local, feedback e invalidateQueries. Cache isolado por conta. Confirmação com window.confirm antes de excluir.
- `frontend/src/App.jsx`: substitui a página provisória por Despesas, mantendo RotaUsuario.
- `frontend/src/pages/Painel.jsx`: texto de orientação atualizado, sem indicadores antecipados.
- `frontend/tests/despesas.test.js`: 40 testes de funções puras.

## Decisões de interface

Filtro inicial é o mês local atual; Limpar filtros exibe todos os meses e categorias. O total considera os registros retornados com os filtros ativos, não o orçamento. Se a gravação ficar fora do filtro, ela permanece salva e a interface orienta a alterar os filtros. Datas aceitam futuro (conforme especificação); entrada de data usa formato ISO internamente e listagem dd/mm/aaaa. Interface aceita decimal com vírgula ou ponto, até 2 casas, sem separador de milhares, valores de R$ 0,01 a R$ 9.999.999.999,99. O banco recebe string decimal normalizada e armazena NUMERIC(12,2); totais calculados em centavos inteiros (BigInt). Ano de 1 a 9999 no formulário. Categoria inativa permanece visível no histórico e filtro; não pode receber nova gravação. Edição de registro vinculado a categoria inativa exige escolher outra ativa (conforme RLS). Nenhum novo requisito de negócio; as escolhas de UI podem ser ajustadas.

## Testes no Windows

Na raiz do projeto, `cd frontend` e `node --test`. Esperados 98 testes unitários (40 rotas, 6 estados, 12 categorias, 40 despesas). Eles testam funções puras, não a API. `npm.cmd run dev` e abrir a URL exibida pelo Vite.

1. Entrar com usuário A. Criar categorias se necessário. Na tela Despesas, cadastrar Alimentação/Supermercado/185,90 e Transporte/Combustível/150,00, datas no mesmo mês selecionado. Total esperado 335,90 se a conta não tiver outros registros correspondentes.
2. Editar supermercado para 200,00. Total esperado 350,00. Testar cancelar edição sem salvar. F5 mantém registros.
3. Filtrar Transporte: 150,00. Selecionar mês sem lançamentos: estado vazio e total 0,00. Limpar filtros: todos os registros próprios. Cadastrar data em outro mês e verificar mudando filtro.
4. Tentar valor zero, negativo, mais de duas casas, valor acima do máximo, descrição vazia, data inválida e categoria ausente. Operações não devem gravar.
5. Excluir combustível: cancelar primeiro, depois confirmar. Total esperado 200,00 após limpar filtro (se só existirem os dados de teste). Testar conexão offline no DevTools e retorno da rede; consultas exibem erro/retry ou aguardam conexão conforme estado do TanStack Query.
6. Sair e entrar na conta B. A lista não pode mostrar despesas/categorias da conta A. Sem categoria ativa, o formulário orienta cadastro. Login admin e tentativa de /despesas redireciona para /admin.
7. Para testar autorização no servidor, usar database/testes_rls.sql já validado na etapa 1; não confundir teste de navegação com RLS. SQL Editor privilegiado confirma persistência, mas ignora RLS. Não editar políticas para resolver erros de interface.
8. Testar 360 px e desktop, Tab, foco, rótulos, ações e confirmação. Revisar com a skill local se instalada; não há auditoria automatizada executada aqui.
9. Ctrl+C, `npm.cmd run build`. Dependências não disponíveis neste ambiente; validar compilação e integração no computador do aluno.
10. Na raiz, `git check-ignore frontend/.env`, `git status`, `git add frontend/src frontend/tests/despesas.test.js docs/design.md docs/etapa7-despesas.md`, `git --no-pager diff --cached --stat`, `git status`, `git commit -m "feat: implementa CRUD de despesas e filtros"`, `git --no-pager log --oneline`.

## Verificações executadas na geração

98 testes unitários passaram, 0 falhas. Análise sintática de 44 arquivos JS/JSX e imports locais sem problemas (parser usado apenas para inspeção, não é dependência do projeto). Sem acesso ao Supabase real ou dependências do frontend instaladas; não executado build, teste de navegador ou Impeccable. A etapa fica pendente de validação local.
