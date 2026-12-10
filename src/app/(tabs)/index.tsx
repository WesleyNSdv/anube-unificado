import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { router } from "expo-router";

import { ThemeToggle } from "@/components/theme-toggle";
import { AppPalette, type ThemeMode } from "@/constants/theme";
import { useCarrinho } from "@/context/CarrinhoContext";
import { useAppTheme } from "@/hooks/use-app-theme";
import { carregarProdutos, type Produto } from "@/lib/menu";

export default function Cardapio() {
  const { mode } = useAppTheme();
  const palette = AppPalette[mode];
  const styles = useMemo(() => createStyles(mode), [mode]);

  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todos");
  const [busca, setBusca] = useState("");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCardapio, setErroCardapio] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  const { adicionar, itens } = useCarrinho();

  useEffect(() => {
    let ativo = true;

    carregarProdutos()
      .then((dados) => {
        if (ativo) setProdutos(dados);
      })
      .catch((erro: unknown) => {
        if (ativo) {
          setErroCardapio(
            erro instanceof Error
              ? erro.message
              : "Não foi possível carregar o cardápio.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  function tentarNovamente() {
    setCarregando(true);
    setErroCardapio(null);
    setTentativa((valor) => valor + 1);
  }

  const categorias = [
    "Todos",
    ...new Set(produtos.map((produto) => produto.categoria)),
  ];

  const textoBusca = busca.trim().toLocaleLowerCase("pt-BR");
  const produtosFiltrados = produtos.filter(
    (produto) =>
      textoBusca === "" ||
      produto.nome.toLocaleLowerCase("pt-BR").includes(textoBusca) ||
      produto.categoria.toLocaleLowerCase("pt-BR").includes(textoBusca),
  );

  const quantidadeCarrinho = itens.reduce(
    (total, item) => total + item.quantidade,
    0,
  );

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <View>
          <Text style={styles.titulo}>Ànube</Text>
          <Text style={styles.subtitulo}>Cardápio</Text>
        </View>
        <ThemeToggle />
      </View>

      <TextInput
        value={busca}
        onChangeText={setBusca}
        placeholder="Buscar produto ou categoria"
        placeholderTextColor={palette.mutedText}
        style={styles.busca}
      />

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
              categoriaSelecionada === categoria && styles.categoriaSelecionada,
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
      {carregando ? (
        <View style={styles.feedback}>
          <ActivityIndicator size="large" color={palette.successText} />
          <Text style={styles.textoFeedback}>Carregando cardápio...</Text>
        </View>
      ) : erroCardapio ? (
        <View style={styles.feedback}>
          <Text style={styles.textoErro}>{erroCardapio}</Text>
          <TouchableOpacity style={styles.botaoAdicionar} onPress={tentarNovamente}>
            <Text style={styles.textoBotao}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.listaProdutos}>
          {categorias.slice(1).map((categoria) => {
            if (
              categoriaSelecionada !== "Todos" &&
              categoriaSelecionada !== categoria
            ) {
              return null;
            }

            const produtosDaCategoria = produtosFiltrados.filter(
              (produto) => produto.categoria === categoria,
            );

            if (produtosDaCategoria.length === 0) return null;

            return (
              <View key={categoria} style={styles.secaoCategoria}>
                <Text style={styles.tituloCategoria}>{categoria}</Text>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {produtosDaCategoria.map((produto) => (
                    <View key={produto.id} style={styles.cardGrade}>
                      {typeof produto.imagem === "string" ? (
                        <Text style={styles.emojiGrade}>{produto.imagem}</Text>
                      ) : (
                        <Image
                          source={produto.imagem}
                          style={styles.imagemProduto}
                          resizeMode="cover"
                        />
                      )}

                      <Text style={styles.nomeProduto}>{produto.nome}</Text>

                      <Text style={styles.descricao}>{produto.descricao}</Text>

                      <TouchableOpacity
                        style={[
                          styles.botaoAdicionar,
                          !produto.disponivel && styles.botaoIndisponivel,
                        ]}
                        onPress={() => adicionar(produto)}
                        disabled={!produto.disponivel}
                      >
                        <Text style={styles.textoBotao}>
                          {produto.disponivel ? "+ Adicionar" : "Indisponível"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            );
          })}

          {produtosFiltrados.length === 0 && (
            <Text style={styles.textoFeedback}>Nenhum produto encontrado.</Text>
          )}
        </ScrollView>
      )}

      {/* Botão do carrinho */}
      <TouchableOpacity
        style={styles.botaoCarrinho}
        onPress={() => router.push("/carrinho")}
      >
        <Text style={styles.textoCarrinho}>
          🛒 Carrinho ({quantidadeCarrinho})
        </Text>
      </TouchableOpacity>

      {/* Gerenciamento e relatórios */}
      <View style={styles.linhaBotoes}>
        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => router.push("/pedidos")}
        >
          <Text style={styles.textoBotaoSecundario}>📋 Pedidos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => router.push("/relatorio")}
        >
          <Text style={styles.textoBotaoSecundario}>📊 Resumo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.botaoSecundario}
          onPress={() => router.push("/join")}
        >
          <Text style={styles.textoBotaoSecundario}>🔗 Relatório</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function createStyles(mode: ThemeMode) {
  const palette = AppPalette[mode];
  const destaque = mode === "dark" ? "#8DD5A6" : "#315C4B";

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: mode === "dark" ? palette.background : "#F7F5ED",
      padding: 20,
    },

    cabecalho: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },

    titulo: {
      fontSize: 32,
      fontWeight: "bold",
      color: destaque,
    },

    subtitulo: {
      fontSize: 20,
      marginBottom: 14,
      color: palette.mutedText,
    },

    busca: {
      backgroundColor: palette.input,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 15,
      color: palette.text,
      marginBottom: 14,
    },

    listaCategorias: {
      maxHeight: 55,
      marginBottom: 18,
    },

    botaoCategoria: {
      backgroundColor: palette.subtleSurface,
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
      color: destaque,
      fontWeight: "bold",
    },

    textoCategoriaSelecionada: {
      color: "#FFFFFF",
    },

    listaProdutos: {
      flex: 1,
    },

    feedback: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
    },

    textoFeedback: {
      color: palette.mutedText,
      textAlign: "center",
    },

    textoErro: {
      color: "#B42318",
      textAlign: "center",
    },

    secaoCategoria: {
      marginBottom: 25,
    },

    tituloCategoria: {
      fontSize: 22,
      fontWeight: "bold",
      color: destaque,
      marginBottom: 14,
    },

    cardGrade: {
      backgroundColor: palette.surface,
      width: 170,
      borderRadius: 16,
      padding: 12,
      marginRight: 12,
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

    nomeProduto: {
      fontSize: 17,
      fontWeight: "bold",
      color: destaque,
      textAlign: "center",
    },

    descricao: {
      color: palette.mutedText,
      marginVertical: 5,
      textAlign: "center",
    },

    botaoAdicionar: {
      backgroundColor: "#315C4B",
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 10,
      marginTop: 10,
      alignSelf: "center",
    },

    botaoIndisponivel: {
      backgroundColor: "#9AA39D",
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

    linhaBotoes: {
      flexDirection: "row",
      gap: 10,
      marginTop: 10,
    },

    botaoSecundario: {
      flex: 1,
      backgroundColor: palette.subtleSurface,
      padding: 14,
      borderRadius: 14,
      alignItems: "center",
    },

    textoBotaoSecundario: {
      color: destaque,
      fontWeight: "bold",
      fontSize: 15,
    },
  });
}
