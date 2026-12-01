-- Teste opcional no SQL Editor. Execute APÓS schema.sql e após criar A, B e C.
-- Troque os três UUIDs abaixo pelos IDs de Authentication > Users.
-- A e B devem ser usuario; C deve ser admin. Execute o arquivo inteiro.
-- Os registros financeiros de teste são revertidos pelo ROLLBACK final.
BEGIN;
SELECT set_config('fincontrol.teste_a', '454765c3-96e8-40e0-8d20-e7c7c5a068d7', true);
SELECT set_config('fincontrol.teste_b', '26ab5152-5e46-4ef8-ae64-465249173543', true);
SELECT set_config('fincontrol.teste_c', '72ad8d59-7120-4b7d-92b4-f9186229a4ef', true);

-- Pré-condições e IDs novos para não tocar nos registros reais.
DO $$
BEGIN
    IF current_setting('fincontrol.teste_a') = current_setting('fincontrol.teste_b')
       OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = current_setting('fincontrol.teste_a')::uuid AND role = 'usuario')
       OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = current_setting('fincontrol.teste_b')::uuid AND role = 'usuario')
       OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = current_setting('fincontrol.teste_c')::uuid AND role = 'admin') THEN
        RAISE EXCEPTION 'Informe UUIDs de duas contas usuario distintas e uma conta admin.';
    END IF;
    PERFORM set_config('fincontrol.cat', gen_random_uuid()::text, true);
    PERFORM set_config('fincontrol.desp', gen_random_uuid()::text, true);
    PERFORM set_config('fincontrol.orc', gen_random_uuid()::text, true);
END $$;

-- Simulação do papel de banco e das claims de uma sessão autenticada.
-- Não é a mesma coisa que executar SELECT como postgres (que ignora RLS).
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', current_setting('fincontrol.teste_a'), true);
SELECT set_config('request.jwt.claims', json_build_object('sub', current_setting('fincontrol.teste_a'), 'role', 'authenticated')::text, true);
DO $$
DECLARE
    a uuid := current_setting('fincontrol.teste_a')::uuid;
    b uuid := current_setting('fincontrol.teste_b')::uuid;
    cat uuid := current_setting('fincontrol.cat')::uuid;
    desp uuid := current_setting('fincontrol.desp')::uuid;
    orc uuid := current_setting('fincontrol.orc')::uuid;
BEGIN
    IF auth.uid() IS DISTINCT FROM a THEN RAISE EXCEPTION 'Sessão A inválida'; END IF;
    INSERT INTO public.categorias_despesas (id_categoria_despesa,user_id,nome) VALUES (cat,a,'Teste RLS ' || cat::text);
    INSERT INTO public.despesas (id_despesa,id_categoria_despesa,user_id,descricao,valor,data_despesa) VALUES (desp,cat,a,'Teste RLS',20,current_date);
    INSERT INTO public.orcamentos (id_orcamento,id_categoria_despesa,user_id,valor_limite,mes,ano) VALUES (orc,cat,a,100,1,2026);
    UPDATE public.despesas SET valor = 30 WHERE id_despesa = desp;
    IF NOT FOUND THEN RAISE EXCEPTION 'A não conseguiu editar a própria despesa'; END IF;
    UPDATE public.orcamentos SET valor_limite = 120 WHERE id_orcamento = orc;
    IF NOT FOUND THEN RAISE EXCEPTION 'A não conseguiu editar o próprio orçamento'; END IF;
    BEGIN
        UPDATE public.profiles SET role = 'admin' WHERE id = a;
        RAISE EXCEPTION 'Falha: A conseguiu executar UPDATE de perfil';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
        PERFORM public.indicadores_admin();
        RAISE EXCEPTION 'Falha: A acessou indicadores administrativos';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
        INSERT INTO public.orcamentos (id_categoria_despesa,user_id,valor_limite,mes,ano) VALUES (cat,a,200,1,2026);
        RAISE EXCEPTION 'Falha: orçamento duplicado aceito';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
        UPDATE public.despesas SET valor = -1 WHERE id_despesa = desp;
        RAISE EXCEPTION 'Falha: valor negativo aceito';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO public.categorias_despesas (user_id,nome) VALUES (b,'Teste em nome alheio');
        RAISE EXCEPTION 'Falha: A cadastrou categoria de B';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
        UPDATE public.despesas SET user_id = b WHERE id_despesa = desp;
        RAISE EXCEPTION 'Falha: A transferiu sua despesa';
    EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN NULL;
    END;
    RAISE NOTICE 'A: cadastro, edição e restrições OK';
END $$;

-- B não vê nem modifica os registros de A.
SELECT set_config('request.jwt.claim.sub', current_setting('fincontrol.teste_b'), true);
SELECT set_config('request.jwt.claims', json_build_object('sub', current_setting('fincontrol.teste_b'), 'role', 'authenticated')::text, true);
DO $$
DECLARE
    a uuid := current_setting('fincontrol.teste_a')::uuid;
    b uuid := current_setting('fincontrol.teste_b')::uuid;
    cat uuid := current_setting('fincontrol.cat')::uuid;
    desp uuid := current_setting('fincontrol.desp')::uuid;
    orc uuid := current_setting('fincontrol.orc')::uuid;
BEGIN
    IF auth.uid() IS DISTINCT FROM b THEN RAISE EXCEPTION 'Sessão B inválida'; END IF;
    IF EXISTS (SELECT 1 FROM public.profiles WHERE id = a)
       OR EXISTS (SELECT 1 FROM public.categorias_despesas WHERE id_categoria_despesa = cat)
       OR EXISTS (SELECT 1 FROM public.despesas WHERE id_despesa = desp)
       OR EXISTS (SELECT 1 FROM public.orcamentos WHERE id_orcamento = orc) THEN
        RAISE EXCEPTION 'Falha: B visualizou dados de A';
    END IF;
    UPDATE public.despesas SET valor = 40 WHERE id_despesa = desp;
    IF FOUND THEN RAISE EXCEPTION 'Falha: B editou despesa de A'; END IF;
    DELETE FROM public.despesas WHERE id_despesa = desp;
    IF FOUND THEN RAISE EXCEPTION 'Falha: B excluiu despesa de A'; END IF;
    DELETE FROM public.orcamentos WHERE id_orcamento = orc;
    IF FOUND THEN RAISE EXCEPTION 'Falha: B excluiu orçamento de A'; END IF;
    BEGIN
        INSERT INTO public.despesas (id_categoria_despesa,user_id,descricao,valor,data_despesa) VALUES (cat,b,'Teste alheio',20,current_date);
        RAISE EXCEPTION 'Falha: B usou categoria de A';
    EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO public.orcamentos (id_categoria_despesa,user_id,valor_limite,mes,ano) VALUES (cat,b,100,1,2026);
        RAISE EXCEPTION 'Falha: B usou categoria de A em orçamento';
    EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN NULL;
    END;
    RAISE NOTICE 'B: isolamento OK';
END $$;

-- C (admin) vê somente contagens.
SELECT set_config('request.jwt.claim.sub', current_setting('fincontrol.teste_c'), true);
SELECT set_config('request.jwt.claims', json_build_object('sub', current_setting('fincontrol.teste_c'), 'role', 'authenticated')::text, true);
DO $$
DECLARE r record;
BEGIN
    IF auth.uid() IS DISTINCT FROM current_setting('fincontrol.teste_c')::uuid THEN RAISE EXCEPTION 'Sessão C inválida'; END IF;
    IF EXISTS (SELECT 1 FROM public.despesas) OR EXISTS (SELECT 1 FROM public.orcamentos)
       OR EXISTS (SELECT 1 FROM public.categorias_despesas) THEN
        RAISE EXCEPTION 'Falha: admin visualizou registros individuais';
    END IF;
    SELECT * INTO r FROM public.indicadores_admin();
    IF NOT FOUND OR r.total_usuarios < 2 OR r.total_despesas < 1 OR r.total_orcamentos < 1 THEN
        RAISE EXCEPTION 'Falha: indicadores incompletos';
    END IF;
    BEGIN
        INSERT INTO public.categorias_despesas (user_id,nome) VALUES (auth.uid(),'Teste admin');
        RAISE EXCEPTION 'Falha: admin cadastrou categoria';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    UPDATE public.despesas SET valor=50 WHERE id_despesa=current_setting('fincontrol.desp')::uuid;
    IF FOUND THEN RAISE EXCEPTION 'Falha: admin editou despesa'; END IF;
    RAISE NOTICE 'C: indicadores e restrições OK';
END $$;

-- A confirma exclusão dos próprios registros de teste.
SELECT set_config('request.jwt.claim.sub', current_setting('fincontrol.teste_a'), true);
SELECT set_config('request.jwt.claims', json_build_object('sub', current_setting('fincontrol.teste_a'), 'role', 'authenticated')::text, true);
DO $$
BEGIN
    DELETE FROM public.despesas WHERE id_despesa=current_setting('fincontrol.desp')::uuid;
    IF NOT FOUND THEN RAISE EXCEPTION 'Falha: A não excluiu despesa própria'; END IF;
    DELETE FROM public.orcamentos WHERE id_orcamento=current_setting('fincontrol.orc')::uuid;
    IF NOT FOUND THEN RAISE EXCEPTION 'Falha: A não excluiu orçamento próprio'; END IF;
END $$;

RESET ROLE;
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub', '', true);
SELECT set_config('request.jwt.claims', '{"role":"anon"}', true);
DO $$
BEGIN
    BEGIN
        PERFORM 1 FROM public.despesas;
        RAISE EXCEPTION 'Falha: anon tem SELECT de despesas';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    BEGIN
        PERFORM public.indicadores_admin();
        RAISE EXCEPTION 'Falha: anon tem EXECUTE da RPC';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RAISE NOTICE 'Anon: bloqueio OK';
END $$;
RESET ROLE;
SELECT 'OK: testes SQL de RLS concluídos. Os dados de teste serão revertidos.' AS resultado;
ROLLBACK;
