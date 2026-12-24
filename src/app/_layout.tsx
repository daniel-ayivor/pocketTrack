import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { ActivityIndicator, Text, View, useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { LocalAuthGate } from '@/components/local-auth-gate';
import { useDatabaseMigrations } from '@/database/migrate';
import '../global.css';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { success, error } = useDatabaseMigrations();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {error ? (
        <View className="flex-1 items-center justify-center bg-slate-50 px-6">
          <Text className="text-center text-lg font-bold text-red-700">
            Database setup failed
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-600">
            {error.message}
          </Text>
        </View>
      ) : success ? (
        <LocalAuthGate>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="settings" />
          </Stack>
        </LocalAuthGate>
      ) : (
        <View className="flex-1 items-center justify-center bg-slate-50">
          <ActivityIndicator color="#0f766e" />
          <Text className="mt-3 text-sm text-slate-600">
            Preparing your data…
          </Text>
        </View>
      )}
    </ThemeProvider>
  );
}
