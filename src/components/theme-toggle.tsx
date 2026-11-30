import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppPalette } from "@/constants/theme";
import { useAppTheme } from "@/hooks/use-app-theme";

export function ThemeToggle() {
  const { mode, toggleTheme, error } = useAppTheme();
  const palette = AppPalette[mode];

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          mode === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"
        }
        onPress={toggleTheme}
        style={[
          styles.button,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <Text style={[styles.label, { color: palette.text }]}>
          {mode === "dark" ? "☀️ Tema claro" : "🌙 Tema escuro"}
        </Text>
      </Pressable>
      {error && (
        <Text style={[styles.error, { color: palette.text }]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-end",
  },
  button: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
  },
  error: {
    fontSize: 10,
    marginTop: 4,
  },
});
