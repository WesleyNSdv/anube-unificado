import type { ThemeMode } from "@/constants/theme";

type ProdutoLocal = {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  disponivel: boolean;
};

type PedidoLocal = {
  id: number;
  status: string;
  criado_em: string;
};

type ItemPedidoLocal = {
  pedido_id: number;
  produto_id: number;
  quantidade: number;
};

let produtosEmMemoria: ProdutoLocal[] = [];
let pedidosEmMemoria: PedidoLocal[] = [];
let itensEmMemoria: ItemPedidoLocal[] = [];
let proximoPedidoId = 1;

export function criarBanco() {}

export function salvarProduto(produto: ProdutoLocal) {
  produtosEmMemoria = [
    ...produtosEmMemoria.filter((item) => item.id !== produto.id),
    produto,
  ];
}

export function listarProdutosBanco() {
  return produtosEmMemoria.map((produto) => ({
    id: produto.id,
    nome: produto.nome,
    descricao: produto.descricao,
    categoria: produto.categoria,
    disponivel: produto.disponivel ? 1 : 0,
  }));
}

export function listarPedidosComProdutos() {
  return itensEmMemoria.flatMap((item) => {
    const pedido = pedidosEmMemoria.find(
      (candidato) => candidato.id === item.pedido_id,
    );
    const produto = produtosEmMemoria.find(
      (candidato) => candidato.id === item.produto_id,
    );

    if (!pedido || !produto) return [];

    return [
      {
        pedido_id: pedido.id,
        status: pedido.status,
        criado_em: pedido.criado_em,
        produto_id: produto.id,
        produto_nome: produto.nome,
        categoria: produto.categoria,
        quantidade: item.quantidade,
      },
    ];
  });
}

export function criarPedidoLocal(
  itens: {
    produto_id: number;
    quantidade: number;
  }[],
) {
  const pedidoId = criarPedidoCRUD("pendente");
  itensEmMemoria = [
    ...itensEmMemoria,
    ...itens.map((item) => ({ ...item, pedido_id: pedidoId })),
  ];
  return pedidoId;
}

export function listarPedidos() {
  return [...pedidosEmMemoria].sort((a, b) => b.id - a.id);
}

export function criarPedidoCRUD(status: string) {
  const pedido: PedidoLocal = {
    id: proximoPedidoId++,
    status,
    criado_em: new Date().toISOString(),
  };
  pedidosEmMemoria = [...pedidosEmMemoria, pedido];
  return pedido.id;
}

export function atualizarStatusPedido(id: number, status: string) {
  pedidosEmMemoria = pedidosEmMemoria.map((pedido) =>
    pedido.id === id ? { ...pedido, status } : pedido,
  );
}

export function excluirPedido(id: number) {
  pedidosEmMemoria = pedidosEmMemoria.filter((pedido) => pedido.id !== id);
  itensEmMemoria = itensEmMemoria.filter((item) => item.pedido_id !== id);
}

const themeStorageKey = "cantina-digital-theme";

export function obterTemaSalvo(): ThemeMode | null {
  if (typeof localStorage === "undefined") return null;

  const tema = localStorage.getItem(themeStorageKey);
  return tema === "light" || tema === "dark" ? tema : null;
}

export function salvarTema(tema: ThemeMode) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(themeStorageKey, tema);
}

export function obterResumoPorCategoria() {
  const totais = new Map<string, number>();

  for (const item of itensEmMemoria) {
    const produto = produtosEmMemoria.find(
      (candidato) => candidato.id === item.produto_id,
    );
    if (!produto) continue;

    totais.set(
      produto.categoria,
      (totais.get(produto.categoria) ?? 0) + item.quantidade,
    );
  }

  return Array.from(totais, ([categoria, total_itens]) => ({
    categoria,
    total_itens,
  }));
}
