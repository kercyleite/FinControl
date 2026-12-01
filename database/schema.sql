-- FinControl | Etapa 1 | PostgreSQL / Supabase
-- Execute uma única vez, em um projeto Supabase novo, pelo SQL Editor (postgres).
-- Não contém DROP, dados de exemplo, senhas ou chaves. Se houver erro, a transação é revertida.
BEGIN;

-- 1. TABELAS: o Auth do Supabase já fornece auth.users.
CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome varchar(100) NOT NULL CHECK (btrim(nome) <> ''),
    role varchar(10) NOT NULL DEFAULT 'usuario' CHECK (role IN ('admin', 'usuario')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.categorias_despesas (
    id_categoria_despesa uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    nome varchar(80) NOT NULL CHECK (nome = btrim(nome) AND nome <> ''),
    descricao text,
    ativo boolean NOT NULL DEFAULT true,
    CONSTRAINT categoria_nome_unico UNIQUE (user_id, nome),
    -- A combinação permite validar também o dono nas tabelas filhas.
    CONSTRAINT categoria_dono_unico UNIQUE (id_categoria_despesa, user_id)
);

CREATE TABLE public.despesas (
    id_despesa uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    id_categoria_despesa uuid NOT NULL,
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    descricao varchar(200) NOT NULL CHECK (btrim(descricao) <> ''),
    -- O limite também rejeita NaN (valor especial do tipo numeric).
    valor numeric(12,2) NOT NULL CHECK (valor > 0 AND valor <= 9999999999.99),
    data_despesa date NOT NULL CHECK (isfinite(data_despesa)),
    CONSTRAINT despesa_categoria_dono_fk FOREIGN KEY (id_categoria_despesa, user_id)
        REFERENCES public.categorias_despesas(id_categoria_despesa, user_id) ON DELETE RESTRICT
);

CREATE TABLE public.orcamentos (
    id_orcamento uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    id_categoria_despesa uuid NOT NULL,
    valor_limite numeric(12,2) NOT NULL CHECK (valor_limite > 0 AND valor_limite <= 9999999999.99),
    mes smallint NOT NULL CHECK (mes BETWEEN 1 AND 12),
    ano smallint NOT NULL CHECK (ano BETWEEN 1 AND 9999),
    CONSTRAINT orcamento_mensal_unico UNIQUE (user_id, id_categoria_despesa, mes, ano),
    CONSTRAINT orcamento_categoria_dono_fk FOREIGN KEY (id_categoria_despesa, user_id)
        REFERENCES public.categorias_despesas(id_categoria_despesa, user_id) ON DELETE RESTRICT
);

-- Índices de apoio aos filtros mensais e às verificações de relacionamentos.
CREATE INDEX despesas_usuario_data_idx ON public.despesas (user_id, data_despesa);
CREATE INDEX despesas_categoria_dono_idx ON public.despesas (id_categoria_despesa, user_id);
CREATE INDEX orcamentos_usuario_periodo_idx ON public.orcamentos (user_id, ano, mes);
CREATE INDEX orcamentos_categoria_dono_idx ON public.orcamentos (id_categoria_despesa, user_id);

-- 2. PRIVILÉGIOS: restringem as operações possíveis antes mesmo de avaliar a RLS.
-- As roles de banco anon/authenticated não são os perfis de negócio admin/usuario.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias_despesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.despesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orcamentos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.profiles, public.categorias_despesas,
    public.despesas, public.orcamentos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT ON TABLE public.categorias_despesas TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.despesas, public.orcamentos TO authenticated;
-- O admin não ganha escrita por causa desses GRANTs: as policies também verificam role.

-- 3. FUNÇÕES INTERNAS: schema separado do schema public exposto pela API.
-- Não adicionar fincontrol_private aos schemas expostos na Data API.
CREATE SCHEMA fincontrol_private;
REVOKE ALL ON SCHEMA fincontrol_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA fincontrol_private TO authenticated;

-- Trigger: o nome vem do cadastro, mas a role NUNCA vem dos metadados.
-- Fallback para contas técnicas criadas no painel Auth sem metadado nome.
-- A tela de cadastro, futuramente, exigirá nome de 1 a 100 caracteres.
CREATE FUNCTION fincontrol_private.criar_perfil()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, nome, role)
    VALUES (NEW.id,
            coalesce(nullif(left(btrim(NEW.raw_user_meta_data ->> 'nome'), 100), ''), 'Usuário'),
            'usuario');
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION fincontrol_private.criar_perfil() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER fincontrol_criar_perfil
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION fincontrol_private.criar_perfil();

-- is_admin() usa somente a identidade da sessão e a role persistida no banco.
-- SECURITY DEFINER permite consultar a tabela sem depender das policies do chamador.
-- O proprietário (postgres, no SQL Editor) precisa conservar os privilégios.
CREATE FUNCTION fincontrol_private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    );
$$;
REVOKE ALL ON FUNCTION fincontrol_private.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION fincontrol_private.is_admin() TO authenticated;

-- 4. POLÍTICAS RLS: USING filtra linhas; WITH CHECK valida novas versões.
-- Sem policy, a operação é negada. O perfil ausente também não libera acesso.
CREATE POLICY profiles_consultar_proprio ON public.profiles
FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));

-- Categorias: apenas cadastro e consulta das próprias categorias.
CREATE POLICY categorias_consultar ON public.categorias_despesas
FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
);
CREATE POLICY categorias_cadastrar ON public.categorias_despesas
FOR INSERT TO authenticated WITH CHECK (
    user_id = (SELECT auth.uid()) AND ativo IS TRUE AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
);

-- Despesas: CRUD completo. O vínculo deve apontar para categoria própria ativa.
CREATE POLICY despesas_consultar ON public.despesas
FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
);
CREATE POLICY despesas_cadastrar ON public.despesas
FOR INSERT TO authenticated WITH CHECK (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    ) AND EXISTS (
        SELECT 1 FROM public.categorias_despesas c
        WHERE c.id_categoria_despesa = despesas.id_categoria_despesa
          AND c.user_id = despesas.user_id AND c.ativo IS TRUE
    )
);
CREATE POLICY despesas_editar ON public.despesas
FOR UPDATE TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
) WITH CHECK (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    ) AND EXISTS (
        SELECT 1 FROM public.categorias_despesas c
        WHERE c.id_categoria_despesa = despesas.id_categoria_despesa
          AND c.user_id = despesas.user_id AND c.ativo IS TRUE
    )
);
CREATE POLICY despesas_excluir ON public.despesas
FOR DELETE TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
);

-- Orçamentos: mesmas regras de propriedade. O UNIQUE impede duplicidade mensal.
CREATE POLICY orcamentos_consultar ON public.orcamentos
FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
);
CREATE POLICY orcamentos_cadastrar ON public.orcamentos
FOR INSERT TO authenticated WITH CHECK (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    ) AND EXISTS (
        SELECT 1 FROM public.categorias_despesas c
        WHERE c.id_categoria_despesa = orcamentos.id_categoria_despesa
          AND c.user_id = orcamentos.user_id AND c.ativo IS TRUE
    )
);
CREATE POLICY orcamentos_editar ON public.orcamentos
FOR UPDATE TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
) WITH CHECK (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    ) AND EXISTS (
        SELECT 1 FROM public.categorias_despesas c
        WHERE c.id_categoria_despesa = orcamentos.id_categoria_despesa
          AND c.user_id = orcamentos.user_id AND c.ativo IS TRUE
    )
);
CREATE POLICY orcamentos_excluir ON public.orcamentos
FOR DELETE TO authenticated USING (
    user_id = (SELECT auth.uid()) AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'usuario'
    )
);

-- 5. RPC ADMINISTRATIVA: expõe somente três contagens, nunca registros individuais.
-- Funções não têm RLS própria: por isso verificamos is_admin() explicitamente.
CREATE FUNCTION public.indicadores_admin()
RETURNS TABLE (total_usuarios bigint, total_despesas bigint, total_orcamentos bigint)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NOT fincontrol_private.is_admin() THEN
        RAISE EXCEPTION 'Acesso restrito ao administrador.' USING ERRCODE = '42501';
    END IF;
    RETURN QUERY SELECT
        (SELECT count(*) FROM public.profiles WHERE role = 'usuario'),
        (SELECT count(*) FROM public.despesas),
        (SELECT count(*) FROM public.orcamentos);
END;
$$;
REVOKE ALL ON FUNCTION public.indicadores_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_admin() TO authenticated;

-- 6. Atualiza o cache da API após a criação do schema.
NOTIFY pgrst, 'reload schema';
COMMIT;

-- Promoção do admin: não acontece automaticamente neste script.
-- Crie a conta primeiro e siga database/GUIA.md para promover seu UUID específico.
