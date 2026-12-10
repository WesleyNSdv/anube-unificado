import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";

import { router } from "expo-router";
import { useCarrinho } from "../context/CarrinhoContext";

export default function PedidoConfirmado() {
  const { pedidoConfirmado, pedidoId } = useCarrinho();

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>✅</Text>

      <Text style={styles.titulo}>
        Pedido confirmado!
      </Text>

      <Text style={styles.subtitulo}>
        Sua seleção foi registrada com sucesso.
      </Text>

      <Text style={styles.quantidade}>
      Número do pedido: #{pedidoId ?? "Não informado"}
      </Text>

      <Text style={styles.tituloLista}>
        Resumo do pedido
      </Text>

      <ScrollView style={styles.lista}>
        {pedidoConfirmado && pedidoConfirmado.length > 0 ? (
          pedidoConfirmado.map((item) => (
            <View key={item.produto.id} style={styles.card}>
              {typeof item.produto.imagem === "string" ? (
  <Text style={styles.emojiProduto}>
    {item.produto.imagem}
  </Text>
) : (
  <Image
    source={item.produto.imagem}
    style={styles.imagemProduto}
    resizeMode="cover"
  />
)}

              <View style={styles.informacoes}>
                <Text style={styles.nome}>
                  {item.produto.nome}
                </Text>

                <Text style={styles.quantidade}>
                  Quantidade: {item.quantidade}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.vazio}>
            Nenhum pedido encontrado.
          </Text>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.botao}
        onPress={() => router.replace("/")}
      >
        <Text style={styles.textoBotao}>
          Voltar ao cardápio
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
      justifyContent: "center",
    },
  
    emoji: {
      fontSize: 55,
      textAlign: "center",
      marginBottom: 10,
    },
  
    titulo: {
      fontSize: 27,
      fontWeight: "bold",
      color: "#315C4B",
      textAlign: "center",
    },
  
    subtitulo: {
      fontSize: 16,
      textAlign: "center",
      marginTop: 10,
      marginBottom: 25,
      color: "#68766B",
    },
  
    tituloLista: {
      fontSize: 20,
      fontWeight: "bold",
      marginBottom: 12,
      color: "#315C4B",
    },
  
    lista: {
      maxHeight: 350,
    },
  
    card: {
      backgroundColor: "#FFFFFF",
      padding: 15,
      borderRadius: 16,
      marginBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 5,
    },
  
    emojiProduto: {
      fontSize: 35,
      marginRight: 15,
    },
  
    informacoes: {
      flex: 1,
    },
  
    nome: {
      fontSize: 17,
      fontWeight: "bold",
      color: "#315C4B",
    },
  
    quantidade: {
      color: "#68766B",
      marginTop: 5,
    },
  
    vazio: {
      textAlign: "center",
      color: "#68766B",
      padding: 20,
    },
  
    botao: {
      backgroundColor: "#315C4B",
      padding: 15,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 20,
    },
  
    textoBotao: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 16,
    },
  
    imagemProduto: {
      width: 65,
      height: 65,
      borderRadius: 12,
      marginRight: 15,
    },
  });