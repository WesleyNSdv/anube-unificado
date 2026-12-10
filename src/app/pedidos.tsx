import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";

import { ThemeToggle } from "@/components/theme-toggle";
import { AppPalette } from "@/constants/theme";
import {
  atualizarStatusPedido,
  criarPedidoCRUD,
  excluirPedido,
  listarPedidos,
  listarPedidosComProdutos,
} from "@/database/database";
import { useAppTheme } from "@/hooks/use-app-theme";

type Pedido = {
  id: number;
  status: string;
  criado_em: string;
};

type ItemDoPedido = {
  produto_nome: string;
  categoria: string;
  quantidade: number;
};

// Ciclo de status: pendente → preparando → concluído → pendente
const proximoStatus: Record<string, string> = {
  pendente: "preparando",
  preparando: "concluído",
  "concluído": "pendente",
};

function rotuloAcao(status: string) {
  if (status === "pendente") return "✏️ Preparar";
  if (status === "preparando") return "✅ Concluir";
  return "↩️ Reabrir";
}

export default function PedidosScreen() {
  const { mode } = useAppTheme();
  const palette = AppPalette[mode];
  const styles = useMemo(() => createStyles(mode), [mode]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [itensPorPedido, setItensPorPedido] = useState<
    Record<number, ItemDoPedido[]>
  >({});
  const [status, setStatus] = useState("pendente");
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [pedidoParaExcluir, setPedidoParaExcluir] = useState<number | null>(
    null,
  );

  function carregarPedidos() {
    try {
      const resultado = listarPedidos();
      setPedidos(resultado);

      const itens: Record<number, ItemDoPedido[]> = {};
      for (const linha of listarPedidosComProdutos()) {
        (itens[linha.pedido_id] ??= []).push({
          produto_nome: linha.produto_nome,
          categoria: linha.categoria,
          quantidade: linha.quantidade,
        });
      }
      setItensPorPedido(itens);
      setErro(null);
    } catch (erro) {
      console.error("Erro ao carregar pedidos:", erro);
      setErro("Não foi possível carregar os pedidos.");
    }
  }

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(carregarPedidos, 0);
      return () => clearTimeout(timeout);
    }, [])
  );

  function adicionarPedido() {
    const statusLimpo = status.trim().toLocaleLowerCase("pt-BR");

    if (statusLimpo === "") {
      setMensagem(null);
      setErro("Informe o status do pedido.");
      return;
    }

    if (statusLimpo.length < 4) {
      setMensagem(null);
      setErro("O status deve ter pelo menos 4 caracteres.");
      return;
    }

    try {
      criarPedidoCRUD(statusLimpo);
      setStatus("pendente");
      carregarPedidos();
      setErro(null);
      setMensagem("Pedido criado com sucesso.");
    } catch (erro) {
      console.error("Erro ao criar pedido:", erro);
      setErro("Não foi possível criar o pedido.");
    }
  }

  function alterarStatus(pedido: Pedido) {
    const novoStatus = proximoStatus[pedido.status] ?? "pendente";

    try {
      atualizarStatusPedido(pedido.id, novoStatus);
      carregarPedidos();
      setErro(null);
      setMensagem(`Pedido #${pedido.id} atualizado para ${novoStatus}.`);
    } catch (erro) {
      console.error("Erro ao atualizar pedido:", erro);
      setErro("Não foi possível atualizar o pedido.");
    }
  }

  function confirmarExclusao() {
    if (pedidoParaExcluir === null) return;

    try {
      excluirPedido(pedidoParaExcluir);
      setMensagem(`Pedido #${pedidoParaExcluir} excluído.`);
      setPedidoParaExcluir(null);
      carregarPedidos();
    } catch (erro) {
      console.error("Erro ao excluir pedido:", erro);
      setErro("Não foi possível excluir o pedido.");
      setPedidoParaExcluir(null);
    }
  }

  return (
    <View style={styles.container}>
      <ThemeToggle />
      <Text style={styles.titulo}>📦 Gerenciar Pedidos</Text>

      <Text style={styles.subtitulo}>
        Pedidos feitos pelo cardápio e criados manualmente (SQLite local).
      </Text>

      {mensagem && <Text style={styles.sucesso}>{mensagem}</Text>}
      {erro && <Text style={styles.erro}>{erro}</Text>}

      <View style={styles.formulario}>
        <Text style={styles.label}>Novo pedido</Text>

        <TextInput
          value={status}
          onChangeText={setStatus}
          placeholder="Status do pedido"
          placeholderTextColor={palette.mutedText}
          style={styles.input}
        />

        <Pressable style={styles.botaoCriar} onPress={adicionarPedido}>
          <Text style={styles.textoBotao}>➕ Criar pedido</Text>
        </Pressable>
      </View>

      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Text style={styles.vazioTitulo}>
              Nenhum pedido encontrado
            </Text>

            <Text style={styles.vazioTexto}>
              Crie um pedido para visualizar o CRUD.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.pedido}>
              Pedido #{item.id}
            </Text>

            <Text style={styles.informacao}>
              Status: {item.status}
            </Text>

            <Text style={styles.informacao}>
              Criado em:{" "}
              {new Date(item.criado_em).toLocaleString("pt-BR")}
            </Text>

            {(itensPorPedido[item.id] ?? []).map((produto, indice) => (
              <Text key={indice} style={styles.itemPedido}>
                • {produto.quantidade}x {produto.produto_nome} (
                {produto.categoria})
              </Text>
            ))}

            <View style={styles.acoes}>
              <Pressable
                style={styles.botaoAtualizar}
                onPress={() => alterarStatus(item)}
              >
                <Text style={styles.textoBotao}>
                  {rotuloAcao(item.status)}
                </Text>
              </Pressable>

              <Pressable
                style={styles.botaoExcluir}
                onPress={() => setPedidoParaExcluir(item.id)}
              >
                <Text style={styles.textoBotao}>
                  🗑️ Excluir
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <Pressable style={styles.botaoVoltar} onPress={() => router.replace("/")}>
        <Text style={styles.textoBotao}>Voltar ao cardápio</Text>
      </Pressable>

      <Modal
        animationType="fade"
        transparent
        visible={pedidoParaExcluir !== null}
        onRequestClose={() => setPedidoParaExcluir(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmacao}>
            <Text style={styles.confirmacaoTitulo}>Excluir pedido?</Text>
            <Text style={styles.confirmacaoTexto}>
              Deseja realmente excluir o pedido #{pedidoParaExcluir}? Essa
              ação não pode ser desfeita.
            </Text>
            <View style={styles.confirmacaoAcoes}>
              <Pressable
                onPress={() => setPedidoParaExcluir(null)}
                style={styles.botaoCancelar}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={confirmarExclusao}
                style={styles.botaoConfirmarExclusao}
              >
                <Text style={styles.textoBotao}>Confirmar exclusão</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function createStyles(mode: "light" | "dark") {
  const palette = AppPalette[mode];

  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
    paddingTop: 55,
    paddingHorizontal: 20,
  },

  titulo: {
    fontSize: 28,
    fontWeight: "800",
    color: palette.text,
  },

  subtitulo: {
    fontSize: 15,
    color: palette.mutedText,
    marginTop: 6,
    marginBottom: 20,
  },

  sucesso: {
    color: palette.successText,
    marginBottom: 10,
  },

  erro: {
    color: "#B42318",
    marginBottom: 10,
  },

  formulario: {
    backgroundColor: palette.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    fontWeight: "700",
    color: palette.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: palette.input,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: palette.text,
    marginBottom: 10,
  },

  botaoCriar: {
    backgroundColor: "#253B32",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  textoBotao: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  lista: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: palette.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },

  pedido: {
    fontSize: 18,
    fontWeight: "800",
    color: palette.text,
    marginBottom: 8,
  },

  informacao: {
    fontSize: 14,
    color: palette.mutedText,
    marginBottom: 5,
  },

  acoes: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },

  itemPedido: {
    fontSize: 14,
    color: palette.text,
    marginBottom: 3,
  },

  botaoVoltar: {
    backgroundColor: "#315C4B",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 14,
  },

  botaoAtualizar: {
    flex: 1,
    backgroundColor: "#536B5F",
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },

  botaoExcluir: {
    flex: 1,
    backgroundColor: "#B74C4C",
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },

  vazio: {
    alignItems: "center",
    paddingVertical: 40,
  },

  vazioTitulo: {
    fontSize: 18,
    fontWeight: "700",
    color: palette.text,
  },

  vazioTexto: {
    color: palette.mutedText,
    marginTop: 6,
    textAlign: "center",
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 28, 38, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  confirmacao: {
    width: "100%",
    maxWidth: 420,
    padding: 22,
    borderRadius: 18,
    backgroundColor: palette.surface,
  },

  confirmacaoTitulo: {
    color: palette.text,
    fontSize: 19,
    fontWeight: "900",
  },

  confirmacaoTexto: {
    color: palette.mutedText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },

  confirmacaoAcoes: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 20,
  },

  botaoCancelar: {
    borderColor: "#D5DCD8",
    borderRadius: 9,
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 13,
  },

  textoCancelar: {
    color: "#46505C",
    fontWeight: "700",
  },

  botaoConfirmarExclusao: {
    backgroundColor: "#B74C4C",
    borderRadius: 9,
    justifyContent: "center",
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  });
}