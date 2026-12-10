import {
    listarPedidos,
    atualizarPedido,
    excluirPedido,
    resumoPorCategoria,
  } from "@/database/banco";
  
  import { router } from "expo-router";
  import { useEffect, useState } from "react";
  
  import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
  } from "react-native";
  
  type Pedido = {
    id: number;
    data: string;
    status: string;
    produto: string;
    categoria: string;
    quantidade: number;
  };
  
  type PedidoAgrupado = {
    id: number;
    data: string;
    status: string;
    produtos: {
      produto: string;
      categoria: string;
      quantidade: number;
    }[];
  };
  
  export default function Pedidos() {
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [resumo, setResumo] = useState<any[]>([]);
    const [mostrarResumo, setMostrarResumo] = useState(false);
  
    // Agrupar os produtos que pertencem ao mesmo pedido
    const pedidosAgrupados = pedidos.reduce(
      (grupos, item) => {
        let pedido = grupos.find((p) => p.id === item.id);
  
        if (!pedido) {
          pedido = {
            id: item.id,
            data: item.data,
            status: item.status,
            produtos: [],
          };
  
          grupos.push(pedido);
        }
  
        pedido.produtos.push({
          produto: item.produto,
          categoria: item.categoria,
          quantidade: item.quantidade,
        });
  
        return grupos;
      },
      [] as PedidoAgrupado[]
    );
  
    async function carregarPedidos() {
      try {
        const resultado = await listarPedidos();
        setPedidos(resultado as Pedido[]);
  
        const resultadoResumo = await resumoPorCategoria();
        setResumo(resultadoResumo as any[]);
      } catch (error) {
        console.error("Erro ao carregar pedidos:", error);
      } finally {
        setCarregando(false);
      }
    }
  
    async function mudarStatus(id: number, statusAtual: string) {
      try {
        const novoStatus =
          statusAtual === "Pendente" ? "Concluído" : "Pendente";
  
        await atualizarPedido(id, novoStatus);
        await carregarPedidos();
      } catch (error) {
        console.error("Erro ao atualizar pedido:", error);
      }
    }
  
    async function confirmarExclusao(id: number) {
      const confirmar = window.confirm(
        `Deseja realmente excluir o pedido #${id}?`
      );
  
      if (!confirmar) return;
  
      try {
        await excluirPedido(id);
        await carregarPedidos();
        window.alert("Pedido excluído com sucesso!");
      } catch (error) {
        console.error("Erro ao excluir pedido:", error);
        window.alert("Não foi possível excluir o pedido.");
      }
    }
  
    useEffect(() => {
      carregarPedidos();
    }, []);
  
    return (
      <View style={styles.container}>
        <Text style={styles.titulo}>Pedidos cadastrados</Text>
  
        <ScrollView
          style={styles.lista}
          showsVerticalScrollIndicator={true}
        >
          {/* Botão do resumo */}
          <TouchableOpacity
            style={styles.botaoResumo}
            onPress={() => setMostrarResumo(!mostrarResumo)}
          >
            <Text style={styles.textoBotaoResumo}>
              {mostrarResumo
                ? "Ocultar resumo ▲"
                : "Visualizar resumo por categoria ▼"}
            </Text>
          </TouchableOpacity>
  
          {/* Resumo por categoria */}
          {mostrarResumo && (
            <View>
              {resumo.map((item, index) => (
                <View key={index} style={styles.cardResumo}>
                  <Text style={styles.nomeResumo}>
                    {item.categoria}
                  </Text>
  
                  <Text>
                    Total de pedidos: {item.total_pedidos}
                  </Text>
  
                  <Text>
                    Total de unidades: {item.total_itens}
                  </Text>
                </View>
              ))}
            </View>
          )}
  
          {/* Lista de pedidos agrupados */}
          {carregando ? (
            <Text>Carregando pedidos...</Text>
          ) : pedidosAgrupados.length === 0 ? (
            <Text>Nenhum pedido cadastrado.</Text>
          ) : (
            pedidosAgrupados.map((item) => (
              <View key={item.id} style={styles.card}>
                <Text style={styles.nome}>
                  Pedido #{item.id}
                </Text>
  
                <Text style={{ fontWeight: "bold", marginTop: 8 }}>
                  Produtos:
                </Text>
  
                {item.produtos.map((produto, index) => (
                  <View key={index} style={{ marginTop: 8 }}>
                    <Text>Produto: {produto.produto}</Text>
                    <Text>Categoria: {produto.categoria}</Text>
                    <Text>Quantidade: {produto.quantidade}</Text>
                  </View>
                ))}
  
                <Text style={{ marginTop: 10 }}>
                  Status: {item.status}
                </Text>
  
                <TouchableOpacity
                  style={styles.botaoStatus}
                  onPress={() => mudarStatus(item.id, item.status)}
                >
                  <Text style={styles.textoBotaoStatus}>
                    {item.status === "Pendente"
                      ? "Marcar como concluído"
                      : "Voltar para pendente"}
                  </Text>
                </TouchableOpacity>
  
                <TouchableOpacity
                  style={styles.botaoExcluir}
                  onPress={() => confirmarExclusao(item.id)}
                >
                  <Text style={styles.textoBotaoExcluir}>
                    Excluir pedido
                  </Text>
                </TouchableOpacity>
  
                <Text style={styles.data}>
                  Data: {new Date(item.data).toLocaleString("pt-BR")}
                </Text>
              </View>
            ))
          )}
  
          {/* Voltar ao cardápio */}
          <TouchableOpacity
            style={styles.botao}
            onPress={() => router.replace("/")}
          >
            <Text style={styles.textoBotao}>
              Voltar ao cardápio
            </Text>
          </TouchableOpacity>
        </ScrollView>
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
      fontSize: 25,
      fontWeight: "bold",
      color: "#315C4B",
      marginBottom: 20,
    },
  
    lista: {
      flex: 1,
    },
  
    card: {
      backgroundColor: "#FFFFFF",
      padding: 16,
      borderRadius: 14,
      marginBottom: 12,
    },
  
    nome: {
      fontSize: 18,
      fontWeight: "bold",
      color: "#315C4B",
      marginBottom: 8,
    },
  
    data: {
      marginTop: 10,
    },
  
    botao: {
      backgroundColor: "#315C4B",
      padding: 15,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 15,
      marginBottom: 15,
    },
  
    textoBotao: {
      color: "#FFFFFF",
      fontWeight: "bold",
    },
  
    botaoStatus: {
      backgroundColor: "#E8E9DF",
      padding: 12,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 12,
    },
  
    textoBotaoStatus: {
      color: "#315C4B",
      fontWeight: "bold",
    },
  
    botaoExcluir: {
      backgroundColor: "#B45D4D",
      padding: 12,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 10,
    },
  
    textoBotaoExcluir: {
      color: "#FFFFFF",
      fontWeight: "bold",
    },
  
    cardResumo: {
      backgroundColor: "#E8E9DF",
      padding: 14,
      borderRadius: 12,
      marginBottom: 10,
    },
  
    nomeResumo: {
      fontSize: 17,
      fontWeight: "bold",
      color: "#315C4B",
      marginBottom: 5,
    },
  
    botaoResumo: {
      backgroundColor: "#315C4B",
      padding: 14,
      borderRadius: 12,
      alignItems: "center",
      marginBottom: 12,
    },
  
    textoBotaoResumo: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 15,
    },
  });