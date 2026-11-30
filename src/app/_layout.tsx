
import { Stack } from 'expo-router';

import { AppThemeProvider } from '@/hooks/use-app-theme';

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      />
    </AppThemeProvider>
  );
}
