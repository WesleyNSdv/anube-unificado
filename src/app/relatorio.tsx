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
import { obterResumoPorCategoria } from "@/database/database";
import { useAppTheme } from "@/hooks/use-app-theme";

type ResumoCategoria = {
  categoria: string;
  total_itens: number;
};

export default function RelatorioScreen() {
  const { mode } = useAppTheme();
  const palette = AppPalette[mode];
  const styles = useMemo(() => createStyles(mode), [mode]);
  const [dados, setDados] = useState<ResumoCategoria[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      try {
        const resultado = obterResumoPorCategoria();
        setDados(resultado);
      } catch (erro) {
        console.error("Erro ao gerar relatório:", erro);
      } finally {
        setCarregando(false);
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  const totalGeral = dados.reduce(
    (total, item) => total + item.total_itens,
    0
  );

  return (
    <View style={styles.container}>
      <ThemeToggle />
      <Text style={styles.titulo}>📊 Resumo dos Pedidos</Text>

      <Text style={styles.subtitulo}>
        Quantidade de itens pedidos por categoria.
      </Text>

      {carregando ? (
        <View style={styles.feedback}>
          <ActivityIndicator size="large" color={palette.successText} />
          <Text>Gerando relatório...</Text>
        </View>
      ) : dados.length === 0 ? (
        <View style={styles.vazio}>
          <Text style={styles.vazioTitulo}>
            Nenhum dado disponível
          </Text>

          <Text style={styles.vazioTexto}>
            Faça pelo menos um pedido para gerar o resumo.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>
              Total de itens pedidos
            </Text>

            <Text style={styles.totalValue}>
              {totalGeral}
            </Text>
          </View>

          <FlatList
            data={dados}
            keyExtractor={(item) => item.categoria}
            contentContainerStyle={styles.lista}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View>
                  <Text style={styles.categoria}>
                    {item.categoria}
                  </Text>

                  <Text style={styles.descricao}>
                    Itens pedidos nesta categoria
                  </Text>
                </View>

                <Text style={styles.quantidade}>
                  {item.total_itens}
                </Text>
              </View>
            )}
          />
        </>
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

  totalCard: {
    backgroundColor: "#253B32",
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
  },

  totalLabel: {
    color: "#E2E9E4",
    fontSize: 13,
    fontWeight: "bold",
  },

  totalValue: {
    color: "#F8B65D",
    fontSize: 36,
    fontWeight: "900",
    marginTop: 5,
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
    borderColor: palette.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  categoria: {
    fontSize: 17,
    fontWeight: "900",
    color: palette.text,
  },

  descricao: {
    color: palette.mutedText,
    fontSize: 12,
    marginTop: 4,
  },

  quantidade: {
    color: "#168447",
    fontSize: 28,
    fontWeight: "900",
  },
  });
}
