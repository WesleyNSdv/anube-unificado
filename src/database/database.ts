import * as SQLite from "expo-sqlite";
import type { ThemeMode } from "@/constants/theme";

const db = SQLite.openDatabaseSync("cantina.db");

export function criarBanco() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY,
      nome TEXT NOT NULL,
      descricao TEXT,
      categoria TEXT NOT NULL,
      imagem TEXT,
      disponivel INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      status TEXT NOT NULL DEFAULT 'pendente',
      criado_em TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS itens_pedido (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      produto_id INTEGER NOT NULL,
      quantidade INTEGER NOT NULL,

      FOREIGN KEY (pedido_id)
        REFERENCES pedidos(id),

      FOREIGN KEY (produto_id)
        REFERENCES produtos(id)
    );

    CREATE TABLE IF NOT EXISTS app_preferences (
      chave TEXT PRIMARY KEY NOT NULL,
      valor TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_itens_pedido_pedido
      ON itens_pedido(pedido_id);

    CREATE INDEX IF NOT EXISTS idx_itens_pedido_produto
      ON itens_pedido(produto_id);

    CREATE INDEX IF NOT EXISTS idx_produtos_categoria
      ON produtos(categoria);

    CREATE INDEX IF NOT EXISTS idx_produtos_nome
      ON produtos(nome);
  `);

  console.log("Banco de dados da Cantina Digital criado!");
}

export function salvarProduto(produto: {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  disponivel: boolean;
}) {
  db.runSync(
    `
      INSERT OR REPLACE INTO produtos
      (id, nome, descricao, categoria, disponivel)
      VALUES (?, ?, ?, ?, ?);
    `,
    [
      produto.id,
      produto.nome,
      produto.descricao,
      produto.categoria,
      produto.disponivel ? 1 : 0,
    ],
  );
}

export function listarProdutosBanco() {
  return db.getAllSync<{
    id: number;
    nome: string;
    descricao: string | null;
    categoria: string;
    disponivel: number;
  }>(`
    SELECT
      id,
      nome,
      descricao,
      categoria,
      disponivel
    FROM produtos
    ORDER BY nome;
  `);
}

/**
 * JOIN entre pedidos, itens_pedido e produtos.
 *
 * Relaciona:
 * pedidos.id
 *      ↓
 * itens_pedido.pedido_id
 *
 * e:
 * itens_pedido.produto_id
 *      ↓
 * produtos.id
 */
export function listarPedidosComProdutos() {
  return db.getAllSync<{
    pedido_id: number;
    status: string;
    criado_em: string;
    produto_id: number;
    produto_nome: string;
    categoria: string;
    quantidade: number;
  }>(`
    SELECT
      pedidos.id AS pedido_id,
      pedidos.status,
      pedidos.criado_em,
      produtos.id AS produto_id,
      produtos.nome AS produto_nome,
      produtos.categoria,
      itens_pedido.quantidade
    FROM pedidos
    INNER JOIN itens_pedido
      ON pedidos.id = itens_pedido.pedido_id
    INNER JOIN produtos
      ON itens_pedido.produto_id = produtos.id
    ORDER BY pedidos.id DESC;
  `);
}

export function criarPedidoLocal(
  itens: {
    produto_id: number;
    quantidade: number;
  }[],
) {
  const agora = new Date().toISOString();

  db.withTransactionSync(() => {
    const resultado = db.runSync(
      `
        INSERT INTO pedidos
        (status, criado_em)
        VALUES (?, ?);
      `,
      ["pendente", agora],
    );

    const pedidoId = resultado.lastInsertRowId;

    for (const item of itens) {
      db.runSync(
        `
          INSERT INTO itens_pedido
          (pedido_id, produto_id, quantidade)
          VALUES (?, ?, ?);
        `,
        [pedidoId, item.produto_id, item.quantidade],
      );
    }
  });

  const ultimoPedido = db.getFirstSync<{ id: number }>(
    `
      SELECT id
      FROM pedidos
      ORDER BY id DESC
      LIMIT 1;
    `,
  );

  return ultimoPedido?.id ?? 0;
}
export function obterResumoPorCategoria() {
  return db.getAllSync<{
    categoria: string;
    total_itens: number;
  }>(`
    SELECT
      produtos.categoria AS categoria,
      SUM(itens_pedido.quantidade) AS total_itens
    FROM itens_pedido
    INNER JOIN produtos
      ON itens_pedido.produto_id = produtos.id
    GROUP BY produtos.categoria
    ORDER BY total_itens DESC;
  `);
}

export function listarPedidos() {
  return db.getAllSync<{
    id: number;
    status: string;
    criado_em: string;
  }>(`
    SELECT id, status, criado_em
    FROM pedidos
    ORDER BY id DESC;
  `);
}

export function criarPedidoCRUD(status: string) {
  const agora = new Date().toISOString();

  // Os valores são vinculados aos placeholders, sem concatenação no SQL.
  const resultado = db.runSync(
    `
      INSERT INTO pedidos (status, criado_em)
      VALUES (?, ?);
    `,
    [status, agora],
  );

  return resultado.lastInsertRowId;
}

export function atualizarStatusPedido(
  id: number,
  status: string,
) {
  db.runSync(
    `
      UPDATE pedidos
      SET status = ?
      WHERE id = ?;
    `,
    [status, id],
  );
}

export function excluirPedido(id: number) {
  db.withTransactionSync(() => {
    db.runSync(
      `
        DELETE FROM itens_pedido
        WHERE pedido_id = ?;
      `,
      [id],
    );

    db.runSync(
      `
        DELETE FROM pedidos
        WHERE id = ?;
      `,
      [id],
    );
  });
}

export function obterTemaSalvo(): ThemeMode | null {
  const preferencia = db.getFirstSync<{ valor: string }>(
    `
      SELECT valor
      FROM app_preferences
      WHERE chave = ?;
    `,
    ["tema"],
  );

  return preferencia?.valor === "dark" || preferencia?.valor === "light"
    ? preferencia.valor
    : null;
}

export function salvarTema(tema: ThemeMode) {
  db.runSync(
    `
      INSERT INTO app_preferences (chave, valor)
      VALUES (?, ?)
      ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor;
    `,
    ["tema", tema],
  );
}

criarBanco();
