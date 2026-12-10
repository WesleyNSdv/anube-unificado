import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";

import { router } from "expo-router";
import { produtos } from "../../data/produtos";
import { useCarrinho } from "../../context/CarrinhoContext";

export default function Cardapio() {
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState("Todos");

  const { adicionar, itens } = useCarrinho();

  const categorias = [
    "Todos",
    "Frutas",
    "Bebidas",
    "Refeições",
  ];

  const produtosFiltrados = produtos.filter((produto) => {
    return (
      categoriaSelecionada === "Todos" ||
      produto.categoria === categoriaSelecionada
    );
  });

  const quantidadeCarrinho = itens.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Ànube</Text>
      <Text style={styles.subtitulo}>Cardápio</Text>

      {/* Categorias */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.listaCategorias}
      >
        {categorias.map((categoria) => (
          <TouchableOpacity
            key={categoria}
            style={[
              styles.botaoCategoria,
              categoriaSelecionada === categoria &&
                styles.categoriaSelecionada,
            ]}
            onPress={() => setCategoriaSelecionada(categoria)}
          >
            <Text
              style={[
                styles.textoCategoria,
                categoriaSelecionada === categoria &&
                  styles.textoCategoriaSelecionada,
              ]}
            >
              {categoria}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Produtos */}
      <ScrollView style={styles.listaProdutos}>
  {categorias.slice(1).map((categoria) => {
    const produtosDaCategoria = produtos.filter(
      (produto) => produto.categoria === categoria
    );

    if (
      categoriaSelecionada !== "Todos" &&
      categoriaSelecionada !== categoria
    ) {
      return null;
    }

    return (
      <View key={categoria} style={styles.secaoCategoria}>
        <Text style={styles.tituloCategoria}>
          {categoria}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {produtosDaCategoria.map((produto) => (
            <View key={produto.id} style={styles.cardGrade}>
              {typeof produto.imagem === "string" ? (
            <Text style={styles.emojiGrade}>
              {produto.imagem}
            </Text>
          ) : (
          <Image
            source={produto.imagem}
            style={styles.imagemProduto}
            resizeMode="cover"
            />
          )}

              <Text style={styles.nomeProduto}>
                {produto.nome}
              </Text>

              <Text style={styles.descricao}>
                {produto.descricao}
              </Text>

              <TouchableOpacity
                style={styles.botaoAdicionar}
                onPress={() => adicionar(produto)}
                disabled={!produto.disponivel}
              >
                <Text style={styles.textoBotao}>
                  {produto.disponivel
                    ? "+ Adicionar"
                    : "Indisponível"}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  })}
</ScrollView>

      {/* Botão do carrinho */}
      <TouchableOpacity
        style={styles.botaoCarrinho}
        onPress={() => router.push("/carrinho")}
      >
        <Text style={styles.textoCarrinho}>
          🛒 Carrinho ({quantidadeCarrinho})
        </Text>
        </TouchableOpacity>

{/* Botão de pedidos */}
<TouchableOpacity
  style={styles.botaoPedidos}
  onPress={() => router.push("/pedidos")}
>
  <Text style={styles.textoBotaoPedidos}>
    📋 Gerenciar pedidos
  </Text>
</TouchableOpacity>
</View>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F5ED",
    padding: 20,
  },

  titulo: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#315C4B",
  },

  subtitulo: {
    fontSize: 20,
    marginBottom: 18,
    color: "#68766B",
  },

  listaCategorias: {
    maxHeight: 55,
    marginBottom: 18,
  },

  botaoCategoria: {
    backgroundColor: "#E8E9DF",
    paddingVertical: 10,
    paddingHorizontal: 17,
    borderRadius: 20,
    marginRight: 10,
    alignSelf: "flex-start",
  },

  categoriaSelecionada: {
    backgroundColor: "#315C4B",
  },

  textoCategoria: {
    color: "#315C4B",
    fontWeight: "bold",
  },

  textoCategoriaSelecionada: {
    color: "#FFFFFF",
  },

  listaProdutos: {
    flex: 1,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    width: "48%",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  emoji: {
    fontSize: 55,
    marginBottom: 10,
  },

  informacoes: {
    width: "100%",
    alignItems: "center",
  },

  nomeProduto: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#315C4B",
    textAlign: "center",
  },

  descricao: {
    color: "#777D75",
    marginVertical: 5,
    textAlign: "center",
  },

  preco: {
    fontSize: 16,
    color: "#315C4B",
    fontWeight: "bold",
  },

  botaoAdicionar: {
    backgroundColor: "#315C4B",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginTop: 10,
    alignSelf: "center",
  },

  textoBotao: {
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  botaoCarrinho: {
    backgroundColor: "#315C4B",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  textoCarrinho: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 17,
  },

  gradeProdutos: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 10,
  },

  secaoCategoria: {
    marginBottom: 25,
  },

  tituloCategoria: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#315C4B",
    marginBottom: 14,
  },

  cardGrade: {
    backgroundColor: "#FFFFFF",
    width: "31%",
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  emojiGrade: {
    fontSize: 55,
    marginBottom: 10,
  },

  imagemProduto: {
    width: "100%",
    height: 110,
    borderRadius: 12,
    marginBottom: 10,
  },
  botaoPedidos: {
    backgroundColor: "#E8E9DF",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  
  textoBotaoPedidos: {
    color: "#315C4B",
    fontWeight: "bold",
    fontSize: 16,
  },
});