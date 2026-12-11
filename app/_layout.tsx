import '../global.css';

import { ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, useColorScheme as useSystemColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { DialogProvider } from '@/components/dialogs';
import { StoreProvider, useStore } from '@/lib/store';
import { NAV_THEME, THEME, useScheme } from '@/lib/theme';

function AppStack() {
  const { ready, settings } = useStore();
  const { setColorScheme } = useColorScheme();
  const scheme = useScheme();
  const t = THEME[scheme];

  // Apply the theme chosen in Settings. On web the shadcn color variables switch on a
  // `dark` class that NativeWind only adds for an explicit "dark", so resolve "system" first.
  const system = useSystemColorScheme() === 'dark' ? 'dark' : 'light';
  const wanted = Platform.OS === 'web' && settings.theme === 'system' ? system : settings.theme;
  useEffect(() => {
    setColorScheme(wanted);
  }, [wanted, setColorScheme]);

  if (!ready) {
    return (
      <View className="bg-background flex-1 items-center justify-center">
        <ActivityIndicator color={t.mutedForeground} />
      </View>
    );
  }

  return (
    <ThemeProvider value={NAV_THEME[scheme]}>
      <DialogProvider>
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: t.background },
            headerTintColor: t.foreground,
            headerTitleStyle: { fontWeight: '600' },
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: t.background },
          }}>
          <Stack.Screen name="index" options={{ title: 'SoberMax', headerLargeTitle: true }} />
          <Stack.Screen name="new" options={{ title: 'New tracker', presentation: 'modal' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="tracker/[id]/index" options={{ title: '' }} />
          <Stack.Screen name="tracker/[id]/timeline" options={{ title: 'Timeline' }} />
          <Stack.Screen name="tracker/[id]/notes" options={{ title: 'Daily notes' }} />
          <Stack.Screen name="tracker/[id]/milestones" options={{ title: 'Milestones' }} />
          <Stack.Screen name="tracker/[id]/savings" options={{ title: 'Savings' }} />
        </Stack>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <PortalHost />
      </DialogProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppStack />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
