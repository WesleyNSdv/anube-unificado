import React, { createContext, useContext, useState } from "react";

type Produto = {
  id: number;
  nome: string;
  descricao: string;
  categoria: string;
  imagem: string;
  disponivel: boolean;
};

type ItemCarrinho = {
  produto: Produto;
  quantidade: number;
};

type CarrinhoContextType = {
  itens: ItemCarrinho[];
  pedidoConfirmado: ItemCarrinho[] | null;
  adicionar: (produto: Produto) => void;
  diminuir: (id: number) => void;
  remover: (id: number) => void;
  limpar: () => void;
  confirmarPedido: () => void;
  pedidoId: number | null;
  setPedidoId: (id: number) => void;
};

const CarrinhoContext = createContext<CarrinhoContextType | undefined>(
  undefined
);

export function CarrinhoProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [pedidoConfirmado, setPedidoConfirmado] =
    useState<ItemCarrinho[] | null>(null);

    const [pedidoId, setPedidoId] = useState<number | null>(null);

  function adicionar(produto: Produto) {
    setItens((listaAtual) => {
      const itemExiste = listaAtual.find(
        (item) => item.produto.id === produto.id
      );

      if (itemExiste) {
        return listaAtual.map((item) =>
          item.produto.id === produto.id
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        );
      }

      return [...listaAtual, { produto, quantidade: 1 }];
    });
  }

  function diminuir(id: number) {
    setItens((listaAtual) =>
      listaAtual
        .map((item) =>
          item.produto.id === id
            ? { ...item, quantidade: item.quantidade - 1 }
            : item
        )
        .filter((item) => item.quantidade > 0)
    );
  }

  function remover(id: number) {
    setItens((listaAtual) =>
      listaAtual.filter((item) => item.produto.id !== id)
    );
  }

  function limpar() {
    setItens([]);
  }

  function confirmarPedido() {
    const copiaPedido = itens.map((item) => ({
      produto: { ...item.produto },
      quantidade: item.quantidade,
    }));

    setPedidoConfirmado(copiaPedido);
    setItens([]);
  }

  return (
    <CarrinhoContext.Provider
      value={{
        itens,
        pedidoConfirmado,
        adicionar,
        diminuir,
        remover,
        limpar,
        confirmarPedido,
        pedidoId,
        setPedidoId,
      }}
    >
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext);

  if (!contexto) {
    throw new Error("O carrinho precisa estar dentro do CarrinhoProvider");
  }

  return contexto;
}