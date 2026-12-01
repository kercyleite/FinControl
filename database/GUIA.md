# Etapa 1 — Banco de dados

Leia `../docs/` e `../specs/` antes de alterar o SQL. Use um projeto Supabase novo, dedicado ao FinControl. Não execute em um banco já usado por outro aplicativo. A proposta de negócio continua sujeita à validação do professor.

## Arquivos

- `schema.sql`: script inicial, transacional, sem DROP. Executar uma única vez como postgres no SQL Editor.
- `testes_rls.sql`: simulação opcional de sessões A, B, C e anon, usando UUIDs de contas reais de teste. Não executar junto com schema.sql. O ROLLBACK desfaz as gravações de teste.

## Instalação

1. Acesse https://supabase.com/dashboard e crie um projeto FinControl, em uma região disponível próxima do Brasil. Guarde a senha do banco fora do Git.
2. No SQL Editor, abra New query, cole todo o schema.sql e execute. Se houver erro, não reexecute partes isoladas: revise a mensagem. O script não é uma migração incremental e não deve ser repetido após sucesso.
3. Em Table Editor, confira profiles, categorias_despesas, despesas e orcamentos, todas com RLS.
4. Em Authentication > Sign In / Providers > Email (o rótulo pode variar), mantenha cadastro por e-mail habilitado e desative Confirm email apenas no ambiente de aula. Reavalie antes de usar dados reais: sem confirmação, não se comprova a propriedade do endereço.
5. Em Authentication > Users, crie três contas de teste usando Add user / Create new user (não Invite), com senhas fortes e confirmação automática se a opção estiver disponível. O trigger cria os perfis como usuario. O painel pode não enviar nome; nesse caso, o trigger usa Usuário. No frontend, o cadastro exigirá nome e enviará o metadado nome.
6. No SQL Editor, consulte os usuários e promova apenas a conta C, pelo UUID:

```sql
select p.id, u.email, p.nome, p.role
from public.profiles p join auth.users u on u.id=p.id;

-- Substitua o UUID de exemplo pelo ID da conta que realmente será admin.
update public.profiles set role='admin'
where id='00000000-0000-0000-0000-000000000000' and role='usuario'
returning id, nome, role;
```

O resultado deve conter uma única linha alterada. Não use o e-mail ou UUID de outra pessoa. Não execute UPDATE sem WHERE. Não se promove administrador pelo frontend.

## Verificação

```sql
select tablename, rowsecurity from pg_tables
where schemaname='public' and tablename in ('profiles','categorias_despesas','despesas','orcamentos');
select tablename, policyname, cmd from pg_policies
where schemaname='public' and tablename in ('profiles','categorias_despesas','despesas','orcamentos')
order by tablename, cmd;
```

Esperado: quatro tabelas com rowsecurity true, onze policies (1 + 2 + 4 + 4). Os privilégios também restringem operações. O SQL Editor como postgres ignora RLS; uma consulta normal nele não demonstra segurança da API.

Abra `testes_rls.sql`, substitua os três UUIDs iniciais e execute o arquivo completo no SQL Editor. Se houver erro, copie a mensagem e execute ROLLBACK se a transação continuar aberta. O teste simula as claims e papéis de banco; a confirmação ponta a ponta com login real e Data API ocorrerá nas etapas de frontend. Não confundir esses testes com teste de cadastro via Auth. Confira que os perfis foram criados pelo trigger ao criar as contas. A RPC `public.indicadores_admin()` será chamada futuramente pela API com sessão admin; as funções internas ficam em `fincontrol_private`, que não deve ser adicionado aos schemas expostos da API.

## Commit local (PowerShell na raiz do FinControl)

```powershell
git status
git add database
git diff --cached --stat
git commit -m "feat: cria schema Supabase e politicas RLS"
git status
```

Nenhum segredo deve ser salvo no projeto. Não é necessário configurar .env nesta etapa. O schema não foi executado em um projeto Supabase real nesta entrega; a confirmação de execução fica a cargo do aluno. Não avançar para o frontend antes do OK.
