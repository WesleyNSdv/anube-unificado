import { produtos } from "../data/produtos";
import * as SQLite from "expo-sqlite";

let banco: SQLite.SQLiteDatabase | null = null;

export async function getBanco() {
  if (!banco) {
    banco = await SQLite.openDatabaseAsync("anube.db");
  }

  return banco;
}

export async function inicializarBanco() {
  const db = await getBanco();

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY,
      nome TEXT NOT NULL,
      categoria TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pendente'
    );

    CREATE TABLE IF NOT EXISTS itens_pedido (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      produto_id INTEGER NOT NULL,
      quantidade INTEGER NOT NULL,
      FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
        ON DELETE CASCADE,
      FOREIGN KEY (produto_id) REFERENCES produtos(id)
    );
  `);
}

export async function sincronizarProdutos() {
  const db = await getBanco();

  for (const produto of produtos) {
    await db.runAsync(
      `INSERT OR IGNORE INTO produtos (id, nome, categoria)
       VALUES (?, ?, ?)`,
      produto.id,
      produto.nome,
      produto.categoria
    );
  }
}

export async function criarPedido(
    itens: { produto_id: number; quantidade: number }[]
  ) {
    const db = await getBanco();
  
    if (itens.length === 0) {
      throw new Error("O pedido não possui produtos.");
    }
  
    const data = new Date().toISOString();
  
    const resultado = await db.runAsync(
      "INSERT INTO pedidos (data, status) VALUES (?, ?)",
      data,
      "Pendente"
    );
  
    const pedidoId = resultado.lastInsertRowId;
  
    for (const item of itens) {
      await db.runAsync(
        `INSERT INTO itens_pedido
         (pedido_id, produto_id, quantidade)
         VALUES (?, ?, ?)`,
        pedidoId,
        item.produto_id,
        item.quantidade
      );
    }
  
    return pedidoId;
  }

  export async function listarPedidos() {
    const db = await getBanco();
  
    const pedidos = await db.getAllAsync(`
      SELECT
        pedidos.id,
        pedidos.data,
        pedidos.status,
        produtos.nome AS produto,
        produtos.categoria,
        itens_pedido.quantidade
      FROM pedidos
      INNER JOIN itens_pedido
        ON pedidos.id = itens_pedido.pedido_id
      INNER JOIN produtos
        ON itens_pedido.produto_id = produtos.id
      ORDER BY pedidos.id DESC;
    `);
  
    return pedidos;
  }

  export async function atualizarPedido(
    pedidoId: number,
    novoStatus: string
  ) {
    const db = await getBanco();
  
    await db.runAsync(
      `UPDATE pedidos
       SET status = ?
       WHERE id = ?`,
      novoStatus,
      pedidoId
    );
  }

  export async function excluirPedido(pedidoId: number) {
    const db = await getBanco();
  
    await db.runAsync(
      "DELETE FROM itens_pedido WHERE pedido_id = ?",
      pedidoId
    );
  
    await db.runAsync(
      "DELETE FROM pedidos WHERE id = ?",
      pedidoId
    );
  }

  export async function resumoPorCategoria() {
    const db = await getBanco();
  
    const resultado = await db.getAllAsync(`
      SELECT
        produtos.categoria,
        COUNT(DISTINCT pedidos.id) AS total_pedidos,
        SUM(itens_pedido.quantidade) AS total_itens
      FROM pedidos
      INNER JOIN itens_pedido
        ON pedidos.id = itens_pedido.pedido_id
      INNER JOIN produtos
        ON itens_pedido.produto_id = produtos.id
      GROUP BY produtos.categoria
      ORDER BY produtos.categoria;
    `);
  
    return resultado;
  }