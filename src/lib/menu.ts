import { criarPedidoLocal, salvarProduto } from "@/database/database";
import { getSupabaseClient } from "./supabase";

export type Produto = {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  emoji: string;
  disponivel: boolean;
};

export type ItemPedidoInput = {
  produto_id: number;
  quantidade: number;
};

function normalizarCategoria(categoria: string | null): string {
  const normalizada = categoria?.trim().toLocaleLowerCase("pt-BR") ?? "";

  if (normalizada.startsWith("salg")) return "Salgados";
  if (normalizada.startsWith("lanch")) return "Lanches";
  if (normalizada.startsWith("beb")) return "Bebidas";
  if (normalizada.startsWith("doc")) return "Doces";

  if (!normalizada) return "Outros";
  return normalizada[0].toLocaleUpperCase("pt-BR") + normalizada.slice(1);
}

function emojiDoProduto(nome: string, categoria: string): string {
  const nomeNormalizado = nome.toLocaleLowerCase("pt-BR");

  if (nomeNormalizado.includes("suco")) return "🧃";
  if (categoria === "Salgados") return "🥟";
  if (categoria === "Lanches") return "🍔";
  if (categoria === "Bebidas") return "🥤";
  if (categoria === "Doces") return "🍫";
  return "🍽️";
}

export async function carregarProdutos(): Promise<Produto[]> {
  const { data, error } = await getSupabaseClient()
    .from("Produtos")
    .select("*")
    .order("id");

  if (error) {
    throw new Error(`Não foi possível carregar o cardápio: ${error.message}`);
  }

  const produtos: Produto[] = data.map((row) => {
    if (row.nome === null) {
      throw new Error(`O produto ${row.id} está sem nome no Supabase.`);
    }

    const categoria = normalizarCategoria(row.categoria);

    return {
      id: row.id,
      nome: row.nome.trim(),
      descricao: row["descrição"]?.trim() ?? "",
      categoria,
      emoji: emojiDoProduto(row.nome, categoria),
      disponivel: row.disponivel === true,
    };
  });

  for (const produto of produtos) {
    salvarProduto({
      id: produto.id,
      nome: produto.nome,
      descricao: produto.descricao,
      categoria: produto.categoria,
      disponivel: produto.disponivel,
    });
  }

  return produtos;
}

export async function enviarPedido(itens: ItemPedidoInput[]): Promise<number> {
  const { data, error } = await getSupabaseClient().rpc("criar_pedido", {
    p_itens: itens,
  });

  if (error) {
    throw new Error(`Não foi possível enviar o pedido: ${error.message}`);
  }

  // Também registra o pedido no SQLite local.
  const pedidoLocalId = criarPedidoLocal(itens);

  console.log(
    `Pedido enviado para o Supabase. ID remoto: ${data}. ID local: ${pedidoLocalId}`,
  );

  return data;
}
