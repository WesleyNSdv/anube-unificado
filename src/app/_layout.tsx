import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import type { PropsWithChildren } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CarrinhoProvider } from '@/context/CarrinhoContext';
import { AppThemeProvider, useAppTheme } from '@/hooks/use-app-theme';

// O banco SQLite local é criado ao importar '@/database/database'
// (feito pelo AppThemeProvider), e o cardápio é gravado nele ao carregar.

SplashScreen.preventAutoHideAsync();

function NavigationTheme({ children }: PropsWithChildren) {
  const { mode } = useAppTheme();

  return (
    <ThemeProvider value={mode === 'dark' ? DarkTheme : DefaultTheme}>
      {children}
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <CarrinhoProvider>
        <NavigationTheme>
          <AnimatedSplashOverlay />

          <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="carrinho" />
            <Stack.Screen name="pedido-confirmado" />
            <Stack.Screen name="pedidos" />
            <Stack.Screen name="relatorio" />
            <Stack.Screen name="join" />
          </Stack>
        </NavigationTheme>
      </CarrinhoProvider>
    </AppThemeProvider>
  );
}
