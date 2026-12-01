# Modelo de dados PostgreSQL

Status: proposta para validação, não é SQL executável. A estrutura de `profiles` segue a instrução mais recente: `id` é o mesmo UUID de `auth.users.id`, e `role` substitui `perfil`. Não há `id_perfil` nem `user_id` duplicado nessa tabela. `created_at` é mantido da proposta inicial como metadado.

## profiles

| Atributo | Tipo | Restrição |
|---|---|---|
| id | UUID | PK e FK para auth.users(id) |
| nome | VARCHAR(100) | NOT NULL, não vazio |
| role | VARCHAR(10) | NOT NULL, DEFAULT usuario, CHECK admin/usuario |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() |

Um trigger cria o perfil no cadastro, usando o nome fornecido e atribuindo `usuario` de forma fixa. Não confia em role enviada por metadados do cliente.

## categorias_despesas

| Atributo | Tipo | Restrição |
|---|---|---|
| id_categoria_despesa | UUID | PK, DEFAULT gen_random_uuid() |
| user_id | UUID | FK para profiles(id), NOT NULL |
| nome | VARCHAR(80) | NOT NULL, não vazio |
| descricao | TEXT | Opcional |
| ativo | BOOLEAN | NOT NULL, DEFAULT TRUE |

UNIQUE (user_id, nome) e UNIQUE (id_categoria_despesa, user_id) para permitir a referência composta nas tabelas filhas.

## despesas

| Atributo | Tipo | Restrição |
|---|---|---|
| id_despesa | UUID | PK, DEFAULT gen_random_uuid() |
| id_categoria_despesa | UUID | NOT NULL, FK composta com user_id |
| user_id | UUID | FK para profiles(id), NOT NULL |
| descricao | VARCHAR(200) | NOT NULL, não vazia |
| valor | NUMERIC(12,2) | NOT NULL, CHECK valor > 0 |
| data_despesa | DATE | NOT NULL |

FK (id_categoria_despesa, user_id) → categorias_despesas(id_categoria_despesa, user_id), garantindo que a categoria pertença ao dono da despesa.

## orcamentos

| Atributo | Tipo | Restrição |
|---|---|---|
| id_orcamento | UUID | PK, DEFAULT gen_random_uuid() |
| user_id | UUID | FK para profiles(id), NOT NULL |
| id_categoria_despesa | UUID | NOT NULL, FK composta com user_id |
| valor_limite | NUMERIC(12,2) | NOT NULL, CHECK valor_limite > 0 |
| mes | SMALLINT | NOT NULL, CHECK entre 1 e 12 |
| ano | SMALLINT | NOT NULL, CHECK entre 1 e 9999 (proposta) |

UNIQUE (user_id, id_categoria_despesa, mes, ano). FK composta igual à de despesas.

## Relacionamentos

- Auth → profiles: 1:1 esperado após o trigger.
- Profiles → categorias, despesas e orçamentos: 1:N.
- Categorias → despesas e orçamentos: 1:N.
- Categorias vinculadas não devem ser excluídas (FK RESTRICT proposta); exclusão de contas não é oferecida no aplicativo. Proposta conservadora: FKs de negócio para profiles com RESTRICT, FK profiles → auth.users com CASCADE. Se futuramente houver exclusão de contas, definir previamente o procedimento de remoção dos dados de negócio.
- `NUMERIC(12,2)` evita imprecisão de ponto flutuante no banco. Totais e percentuais são derivados; não criar tabelas de saldo.
- A categoria ativa para novos registros e alterações de vínculo deve ser validada no banco (policy de escrita ou mecanismo equivalente); categorias já vinculadas continuam legíveis.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : possui
    PROFILES ||--o{ CATEGORIAS_DESPESAS : cadastra
    PROFILES ||--o{ DESPESAS : registra
    PROFILES ||--o{ ORCAMENTOS : planeja
    CATEGORIAS_DESPESAS ||--o{ DESPESAS : classifica
    CATEGORIAS_DESPESAS ||--o{ ORCAMENTOS : define
    AUTH_USERS {
        uuid id PK
        string email
    }
    PROFILES {
        uuid id PK,FK
        varchar nome
        varchar role
        timestamptz created_at
    }
    CATEGORIAS_DESPESAS {
        uuid id_categoria_despesa PK
        uuid user_id FK
        varchar nome
        text descricao
        boolean ativo
    }
    DESPESAS {
        uuid id_despesa PK
        uuid id_categoria_despesa FK
        uuid user_id FK
        varchar descricao
        numeric valor
        date data_despesa
    }
    ORCAMENTOS {
        uuid id_orcamento PK
        uuid user_id FK
        uuid id_categoria_despesa FK
        numeric valor_limite
        smallint mes
        smallint ano
    }
```
