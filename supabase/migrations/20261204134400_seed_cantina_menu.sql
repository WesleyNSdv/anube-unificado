BEGIN;

WITH produtos(nome, categoria) AS (
  VALUES
    ('Banana', 'Frutas'),
    ('Maçã', 'Frutas'),
    ('Laranja', 'Frutas'),
    ('Melancia', 'Frutas'),
    ('Mamão', 'Frutas'),
    ('Melão', 'Frutas'),
    ('Água', 'Bebidas'),
    ('Suco natural', 'Bebidas'),
    ('Leite', 'Bebidas'),
    ('Vitamina de frutas', 'Bebidas'),
    ('Arroz', 'Refeições'),
    ('Feijão', 'Refeições'),
    ('Macarrão', 'Refeições'),
    ('Frango', 'Refeições'),
    ('Carne moída', 'Refeições'),
    ('Purê de batata', 'Refeições'),
    ('Legumes cozidos', 'Refeições')
)
INSERT INTO public."Produtos" (nome, categoria, disponivel)
SELECT produtos.nome, produtos.categoria, TRUE
FROM produtos
WHERE NOT EXISTS (
  SELECT 1
  FROM public."Produtos" AS existente
  WHERE lower(trim(existente.nome)) = lower(produtos.nome)
);

COMMIT;
