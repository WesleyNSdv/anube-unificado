import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  Image,
} from "react-native";

import { router } from "expo-router";
import { useCarrinho } from "../context/CarrinhoContext";
import { criarPedido } from "@/database/banco";

export default function Carrinho() {
    const [confirmarLimpeza, setConfirmarLimpeza] = React.useState(false);
  const { itens, adicionar, diminuir, remover, limpar, confirmarPedido, setPedidoId } =
    useCarrinho();

  const quantidadeTotal = itens.reduce(
    (soma, item) => soma + item.quantidade,
    0
  );

  async function finalizar() {
    if (itens.length === 0) {
      Alert.alert("Carrinho vazio", "Adicione produtos antes de continuar.");
      return;
    }
  
    try {
      const itensPedido = itens.map((item) => ({
        produto_id: item.produto.id,
        quantidade: item.quantidade,
      }));
  
      const pedidoId = await criarPedido(itensPedido);
      setPedidoId(pedidoId);
  
      confirmarPedido();
      router.push("/pedido-confirmado");
  
      Alert.alert(
        "Pedido registrado",
        `Seu pedido nº ${pedidoId} foi salvo com sucesso!`
      );
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
  
      Alert.alert(
        "Erro",
        "Não foi possível salvar seu pedido. Tente novamente."
      );
    }
  }
  
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Meu Carrinho 🛒</Text>

      {itens.length === 0 ? (
        <View style={styles.vazio}>
          <Text style={styles.textoVazio}>
            Seu carrinho está vazio.
          </Text>

          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => router.back()}
          >
            <Text style={styles.textoBotao}>
              Voltar ao cardápio
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView style={styles.lista}>
            {itens.map((item) => (
              <View
                key={item.produto.id}
                style={styles.card}
              >
                {typeof item.produto.imagem === "string" ? (
  <Text style={styles.emoji}>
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

                  <View style={styles.controles}>
                    <TouchableOpacity
                      style={styles.botaoQuantidade}
                      onPress={() => diminuir(item.produto.id)}
                    >
                      <Text style={styles.textoQuantidade}>−</Text>
                    </TouchableOpacity>

                    <Text style={styles.quantidade}>
                      {item.quantidade}
                    </Text>

                    <TouchableOpacity
                      style={styles.botaoQuantidade}
                      onPress={() => adicionar(item.produto)}
                    >
                      <Text style={styles.textoQuantidade}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => remover(item.produto.id)}
                  >
                    <Text style={styles.remover}>
                      Remover produto
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.resumo}>
            <Text style={styles.textoResumo}>
              Quantidade de itens: {quantidadeTotal}
            </Text>

            <Text style={styles.total}>
              Total de produtos: {quantidadeTotal}
            </Text>

            <TouchableOpacity
             style={styles.botaoLimpar}
                onPress={() => setConfirmarLimpeza(true)}
            >
              <Text style={styles.textoLimpar}>
                Limpar carrinho
             </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoFinalizar}
              onPress={finalizar}
            >
              <Text style={styles.textoFinalizar}>
                Continuar pedido
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Janela de confirmação começa aqui */}
      <Modal
       visible={confirmarLimpeza}
       transparent={true}
       animationType="fade"
       onRequestClose={() => setConfirmarLimpeza(false)}
       >
       <View style={styles.fundoModal}>
  <View style={styles.caixaModal}>
    <Text style={styles.tituloModal}>
      Limpar carrinho?
    </Text>

    <Text style={styles.textoModal}>
      Deseja remover todos os produtos do carrinho?
    </Text>

    <View style={styles.acoesModal}>
      <TouchableOpacity
        onPress={() => setConfirmarLimpeza(false)}
        style={styles.botaoCancelar}
      >
        <Text>Cancelar</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          limpar();
          setConfirmarLimpeza(false);
        }}
        style={styles.botaoConfirmar}
      >
        <Text style={styles.textoConfirmar}>
          Limpar
        </Text>
      </TouchableOpacity>
    </View>
  </View>
</View>
       </Modal>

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
    fontSize: 27,
    fontWeight: "bold",
    color: "#315C4B",
    marginBottom: 20,
  },

  lista: {
    flex: 1,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    flexDirection: "row",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  emoji: {
    fontSize: 40,
    marginRight: 12,
  },

  informacoes: {
    flex: 1,
  },

  nome: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#315C4B",
  },

  controles: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },

  botaoQuantidade: {
    backgroundColor: "#E6A15A",
    width: 35,
    height: 35,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  textoQuantidade: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  quantidade: {
    fontSize: 18,
    marginHorizontal: 15,
    color: "#315C4B",
  },

  remover: {
    color: "#B45D4D",
    marginTop: 5,
  },

  resumo: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 16,
    marginTop: 10,
  },

  textoResumo: {
    fontSize: 16,
    color: "#68766B",
  },

  total: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#315C4B",
    marginVertical: 12,
  },

  botaoLimpar: {
    padding: 12,
    alignItems: "center",
  },

  textoLimpar: {
    color: "#B45D4D",
  },

  botaoFinalizar: {
    backgroundColor: "#315C4B",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  textoFinalizar: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  vazio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  textoVazio: {
    fontSize: 18,
    marginBottom: 20,
    color: "#68766B",
  },

  botaoVoltar: {
    backgroundColor: "#315C4B",
    padding: 15,
    borderRadius: 12,
  },

  textoBotao: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  fundoModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  caixaModal: {
    backgroundColor: "#F7F5ED",
    padding: 25,
    borderRadius: 16,
    width: "100%",
    maxWidth: 350,
  },

  tituloModal: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#315C4B",
  },

  textoModal: {
    fontSize: 16,
    marginBottom: 20,
    color: "#68766B",
  },

  acoesModal: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 15,
  },

  botaoCancelar: {
    padding: 12,
  },

  botaoConfirmar: {
    backgroundColor: "#315C4B",
    padding: 12,
    borderRadius: 8,
  },

  textoConfirmar: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  imagemProduto: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
  },
});