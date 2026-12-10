BEGIN;

ALTER TABLE public.pedidos
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pendente';

ALTER TABLE public."Itens_Pedido"
  ADD COLUMN IF NOT EXISTS pedido_id bigint;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint
    WHERE conname = 'fk_itens_pedido_pedido_id'
      AND conrelid = 'public."Itens_Pedido"'::regclass
  ) THEN
    ALTER TABLE public."Itens_Pedido"
      ADD CONSTRAINT fk_itens_pedido_pedido_id
      FOREIGN KEY (pedido_id)
      REFERENCES public.pedidos (id)
      ON DELETE CASCADE;
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_itens_pedido_pedido_id
  ON public."Itens_Pedido" (pedido_id);

CREATE OR REPLACE FUNCTION public.criar_pedido(p_itens jsonb)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $function$
DECLARE
  v_pedido_id bigint;
  v_total_itens integer;
BEGIN
  IF p_itens IS NULL OR pg_catalog.jsonb_typeof(p_itens) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'A lista de itens do pedido é inválida.';
  END IF;

  v_total_itens := pg_catalog.jsonb_array_length(p_itens);

  IF v_total_itens < 1 OR v_total_itens > 50 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'O pedido deve conter entre 1 e 50 produtos.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_to_recordset(p_itens) AS item(produto_id bigint, quantidade integer)
    WHERE item.produto_id IS NULL
      OR item.produto_id < 1
      OR item.quantidade IS NULL
      OR item.quantidade < 1
      OR item.quantidade > 50
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Um ou mais itens do pedido são inválidos.';
  END IF;

  IF EXISTS (
    SELECT item.produto_id
    FROM pg_catalog.jsonb_to_recordset(p_itens) AS item(produto_id bigint, quantidade integer)
    GROUP BY item.produto_id
    HAVING pg_catalog.count(*) > 1
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'O pedido contém produtos duplicados.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_to_recordset(p_itens) AS item(produto_id bigint, quantidade integer)
    LEFT JOIN public."Produtos" AS produto ON produto.id = item.produto_id
    WHERE produto.id IS NULL OR produto.disponivel IS DISTINCT FROM TRUE
  ) THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Um ou mais produtos não estão disponíveis.';
  END IF;

  INSERT INTO public.pedidos (status)
  VALUES ('pendente')
  RETURNING id INTO v_pedido_id;

  INSERT INTO public."Itens_Pedido" (pedido_id, produto_id, quantidade)
  SELECT v_pedido_id, item.produto_id, item.quantidade
  FROM pg_catalog.jsonb_to_recordset(p_itens) AS item(produto_id bigint, quantidade integer);

  RETURN v_pedido_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.criar_pedido(jsonb) FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.criar_pedido(jsonb) TO anon, authenticated;

COMMIT;
