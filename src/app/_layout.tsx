import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { useEffect } from 'react';

import { inicializarBanco, sincronizarProdutos } from '@/database/banco';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CarrinhoProvider } from '@/context/CarrinhoContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    async function prepararBanco() {
      try {
        await inicializarBanco();
        await sincronizarProdutos();
        console.log('Banco de dados inicializado com sucesso!');
      } catch (error) {
        console.error('Erro ao inicializar banco:', error);
      }
    }

    prepararBanco();
  }, []);

  return (
    <CarrinhoProvider>
      <ThemeProvider
        value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
      >
        <AnimatedSplashOverlay />

        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="carrinho" />
          <Stack.Screen name="pedido-confirmado" />
          <Stack.Screen name="pedidos" />
        </Stack>
      </ThemeProvider>
    </CarrinhoProvider>
  );
}