import type { ImageSourcePropType } from "react-native";

import { produtos as produtosLocais } from "@/data/produtos";
import { criarPedidoLocal, salvarProduto } from "@/database/database";
import { getSupabaseClient, supabaseConfigurado } from "./supabase";

export type Produto = {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  emoji: string;
  /** Foto do produto (assets/produtos) ou, se não houver, o emoji. */
  imagem: ImageSourcePropType | string;
  disponivel: boolean;
};

const fotosPorNome = new Map<string, ImageSourcePropType>(
  produtosLocais.map((produto) => [
    produto.nome.toLocaleLowerCase("pt-BR"),
    produto.imagem as ImageSourcePropType,
  ]),
);

function imagemDoProduto(nome: string, emoji: string) {
  return fotosPorNome.get(nome.toLocaleLowerCase("pt-BR")) ?? emoji;
}

function salvarCardapioLocal(cardapio: Produto[]) {
  for (const produto of cardapio) {
    salvarProduto({
      id: produto.id,
      nome: produto.nome,
      descricao: produto.descricao,
      categoria: produto.categoria,
      disponivel: produto.disponivel,
    });
  }
}

/** Cardápio local (src/data/produtos.ts), usado quando o Supabase não está disponível. */
function carregarProdutosLocais(): Produto[] {
  const cardapio = produtosLocais.map((produto) => {
    const emoji = emojiDoProduto(produto.nome, produto.categoria);
    return {
      id: produto.id,
      nome: produto.nome,
      descricao: produto.descricao,
      categoria: produto.categoria,
      emoji,
      imagem: (produto.imagem as ImageSourcePropType) ?? emoji,
      disponivel: produto.disponivel,
    };
  });

  salvarCardapioLocal(cardapio);
  return cardapio;
}

export type ItemPedidoInput = {
  produto_id: number;
  quantidade: number;
};

const catalogoPendente = [
  { nome: "Banana", categoria: "Frutas" },
  { nome: "Maçã", categoria: "Frutas" },
  { nome: "Laranja", categoria: "Frutas" },
  { nome: "Melancia", categoria: "Frutas" },
  { nome: "Mamão", categoria: "Frutas" },
  { nome: "Melão", categoria: "Frutas" },
  { nome: "Água", categoria: "Bebidas" },
  { nome: "Suco natural", categoria: "Bebidas" },
  { nome: "Leite", categoria: "Bebidas" },
  { nome: "Vitamina de frutas", categoria: "Bebidas" },
  { nome: "Arroz", categoria: "Refeições" },
  { nome: "Feijão", categoria: "Refeições" },
  { nome: "Macarrão", categoria: "Refeições" },
  { nome: "Frango", categoria: "Refeições" },
  { nome: "Carne moída", categoria: "Refeições" },
  { nome: "Purê de batata", categoria: "Refeições" },
  { nome: "Legumes cozidos", categoria: "Refeições" },
];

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
  const emojisPorProduto: Record<string, string> = {
    banana: "🍌",
    maçã: "🍎",
    laranja: "🍊",
    melancia: "🍉",
    mamão: "🥭",
    melão: "🍈",
    água: "💧",
    "suco natural": "🧃",
    leite: "🥛",
    "vitamina de frutas": "🥤",
    arroz: "🍚",
    feijão: "🫘",
    macarrão: "🍝",
    frango: "🍗",
    "carne moída": "🥩",
    "purê de batata": "🥔",
    "legumes cozidos": "🥦",
  };

  if (emojisPorProduto[nomeNormalizado]) {
    return emojisPorProduto[nomeNormalizado];
  }
  if (nomeNormalizado.includes("suco")) return "🧃";
  if (categoria === "Salgados") return "🥟";
  if (categoria === "Lanches") return "🍔";
  if (categoria === "Bebidas") return "🥤";
  if (categoria === "Doces") return "🍫";
  return "🍽️";
}

export async function carregarProdutos(): Promise<Produto[]> {
  if (!supabaseConfigurado()) {
    return carregarProdutosLocais();
  }

  const { data, error } = await getSupabaseClient()
    .from("Produtos")
    .select("*")
    .order("id");

  if (error) {
    throw new Error(`Não foi possível carregar o cardápio: ${error.message}`);
  }

  const produtosDoBanco: Produto[] = data.map((row) => {
    if (row.nome === null) {
      throw new Error(`O produto ${row.id} está sem nome no Supabase.`);
    }

    const categoria = normalizarCategoria(row.categoria);
    const nome = row.nome.trim();
    const emoji = emojiDoProduto(nome, categoria);

    return {
      id: row.id,
      nome,
      descricao: row["descrição"]?.trim() ?? "",
      categoria,
      emoji,
      imagem: imagemDoProduto(nome, emoji),
      disponivel: row.disponivel === true,
    };
  });

  const categoriasDoCardapio = new Map(
    catalogoPendente.map((produto) => [
      produto.nome.toLocaleLowerCase("pt-BR"),
      produto.categoria,
    ]),
  );
  const produtosUnicos = new Map<string, Produto>();

  for (const produto of produtosDoBanco) {
    const nomeNormalizado = produto.nome.toLocaleLowerCase("pt-BR");
    const existente = produtosUnicos.get(nomeNormalizado);
    const categoriaPreferida = categoriasDoCardapio.get(nomeNormalizado);

    if (
      !existente ||
      (produto.categoria === categoriaPreferida &&
        existente.categoria !== categoriaPreferida)
    ) {
      produtosUnicos.set(nomeNormalizado, produto);
    }
  }

  const produtos = Array.from(produtosUnicos.values());
  const nomesCadastrados = new Set(
    produtos.map((produto) => produto.nome.toLocaleLowerCase("pt-BR")),
  );
  const produtosPendentes: Produto[] = catalogoPendente
    .filter(
      (produto) =>
        !nomesCadastrados.has(produto.nome.toLocaleLowerCase("pt-BR")),
    )
    .map((produto, index) => {
      const emoji = emojiDoProduto(produto.nome, produto.categoria);
      return {
        id: -(index + 1),
        nome: produto.nome,
        descricao: "Cadastro em atualização no Supabase.",
        categoria: produto.categoria,
        emoji,
        imagem: imagemDoProduto(produto.nome, emoji),
        // Ainda não existe no Supabase, então não pode ser pedido.
        disponivel: false,
      };
    });

  const cardapio = [...produtos, ...produtosPendentes];
  salvarCardapioLocal(cardapio);
  return cardapio;
}

export async function enviarPedido(itens: ItemPedidoInput[]): Promise<number> {
  if (itens.length === 0) {
    throw new Error("O pedido não possui produtos.");
  }

  // Sem Supabase configurado, o pedido fica apenas no SQLite local.
  if (!supabaseConfigurado()) {
    return criarPedidoLocal(itens);
  }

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
