import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import { obterTemaSalvo, salvarTema } from "@/database/database";
import type { ThemeMode } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type ThemeContextValue = {
  mode: ThemeMode;
  toggleTheme: () => void;
  error: string | null;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [savedScheme, setSavedScheme] = useState<ThemeMode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mode = savedScheme ?? (systemScheme === "dark" ? "dark" : "light");

  useEffect(() => {
    const timeout = setTimeout(() => {
      try {
        setSavedScheme(obterTemaSalvo());
      } catch (loadError) {
        console.error("Não foi possível carregar o tema salvo:", loadError);
        setError("Não foi possível carregar a preferência de tema.");
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextScheme = mode === "dark" ? "light" : "dark";
    setSavedScheme(nextScheme);

    try {
      salvarTema(nextScheme);
      setError(null);
    } catch (saveError) {
      console.error("Não foi possível salvar a preferência de tema:", saveError);
      setError("Tema alterado, mas não foi possível salvar a preferência.");
    }
  }, [mode]);

  const value = useMemo(
    () => ({ mode, toggleTheme, error }),
    [mode, toggleTheme, error],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme precisa estar dentro de AppThemeProvider.");
  }
  return context;
}
