# Changelog — Ànube

## [Não lançado] - 2026-12-10

### União dos repositórios

- Os repositórios `i91fontzzb/anube` e `lobodylan714/-nube` foram unidos em um único app, preservando o histórico git de ambos.
- Do anube: cardápio com fotos dos produtos, carrinho (`CarrinhoContext`), tela de pedido confirmado.
- Do -nube: Supabase, CRUD de pedidos, relatórios (resumo por categoria e JOIN), tema claro/escuro, ESLint.
- Banco SQLite unificado em `src/database/database.ts` (`anube.db`); `banco.ts` removido.
- Sem `.env` configurado, o cardápio e os pedidos funcionam apenas com o SQLite local.
- Pedidos mostram os produtos de cada pedido e seguem o ciclo pendente → preparando → concluído.

## [v0.1.0-rc.1] - 2026-12-04

### Adicionado

- Integração com o banco de dados Supabase.
- Cadastro e exibição dos produtos do cardápio.
- Organização dos produtos por categorias.
- Produtos nas categorias Frutas, Bebidas e Refeições.
- 17 produtos cadastrados no banco de dados.

### Categorias

- **Frutas:** Banana, Maçã, Laranja, Melancia, Mamão e Melão.
- **Bebidas:** Água, Suco natural, Leite e Vitamina de frutas.
- **Refeições:** Arroz, Feijão, Macarrão, Frango, Carne moída, Purê de batata e Legumes cozidos.

### Status

- Versão candidata a lançamento (Release Candidate).
- Testes formais ainda pendentes.
