import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { router } from "expo-router";

import { ThemeToggle } from "@/components/theme-toggle";
import { AppPalette, type ThemeMode } from "@/constants/theme";
import { listarPedidosComProdutos } from "@/database/database";
import { useAppTheme } from "@/hooks/use-app-theme";

type ResultadoJoin = {
  pedido_id: number;
  status: string;
  criado_em: string;
  produto_id: number;
  produto_nome: string;
  categoria: string;
  quantidade: number;
};

export default function JoinScreen() {
  const { mode } = useAppTheme();
  const palette = AppPalette[mode];
  const styles = useMemo(() => createStyles(mode), [mode]);
  const [dados, setDados] = useState<ResultadoJoin[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      try {
        const resultado = listarPedidosComProdutos();
        setDados(resultado);
      } catch (erro) {
        console.error("Erro ao executar JOIN:", erro);
      } finally {
        setCarregando(false);
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.container}>
      <ThemeToggle />
      <Text style={styles.titulo}>📊 Relatório de Pedidos</Text>

      <Text style={styles.subtitulo}>
        Dados relacionados usando JOIN entre pedidos, itens_pedido e produtos.
      </Text>

      {carregando ? (
        <View style={styles.feedback}>
          <ActivityIndicator size="large" color={palette.successText} />
          <Text>Carregando relatório...</Text>
        </View>
      ) : dados.length === 0 ? (
        <View style={styles.vazio}>
          <Text style={styles.vazioTitulo}>Nenhum pedido encontrado</Text>
          <Text style={styles.vazioTexto}>
            Faça um pedido pelo cardápio para visualizar os dados relacionados.
          </Text>
        </View>
      ) : (
        <FlatList
          data={dados}
          keyExtractor={(item) =>
            `${item.pedido_id}-${item.produto_id}`
          }
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cabecalho}>
                <Text style={styles.pedido}>
                  Pedido #{item.pedido_id}
                </Text>

                <Text style={styles.status}>
                  {item.status}
                </Text>
              </View>

              <Text style={styles.produto}>
                {item.produto_nome}
              </Text>

              <Text style={styles.informacao}>
                Categoria: {item.categoria}
              </Text>

              <Text style={styles.informacao}>
                Quantidade: {item.quantidade}
              </Text>

              <Text style={styles.data}>
                Criado em: {new Date(item.criado_em).toLocaleString("pt-BR")}
              </Text>
            </View>
          )}
        />
      )}

      <Pressable style={styles.botaoVoltar} onPress={() => router.replace("/")}>
        <Text style={styles.textoVoltar}>Voltar ao cardápio</Text>
      </Pressable>
    </View>
  );
}

function createStyles(mode: ThemeMode) {
  const palette = AppPalette[mode];

  return StyleSheet.create({
  botaoVoltar: {
    backgroundColor: "#315C4B",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },

  textoVoltar: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  container: {
    flex: 1,
    backgroundColor: palette.background,
    padding: 24,
  },

  titulo: {
    fontSize: 28,
    fontWeight: "900",
    color: palette.text,
    marginBottom: 8,
  },

  subtitulo: {
    color: palette.mutedText,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },

  feedback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  vazio: {
    backgroundColor: palette.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginTop: 20,
  },

  vazioTitulo: {
    fontSize: 18,
    fontWeight: "900",
    color: palette.text,
  },

  vazioTexto: {
    color: palette.mutedText,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },

  lista: {
    paddingBottom: 30,
    gap: 12,
  },

  card: {
    backgroundColor: palette.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E8EAED",
  },

  cabecalho: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  pedido: {
    fontSize: 17,
    fontWeight: "900",
    color: palette.text,
  },

  status: {
    color: "#168447",
    fontWeight: "bold",
    textTransform: "uppercase",
    fontSize: 11,
  },

  produto: {
    fontSize: 18,
    fontWeight: "900",
    color: palette.text,
    marginBottom: 8,
  },

  informacao: {
    color: palette.mutedText,
    fontSize: 13,
    marginTop: 4,
  },

  data: {
    color: palette.mutedText,
    fontSize: 11,
    marginTop: 12,
  },
  });
}