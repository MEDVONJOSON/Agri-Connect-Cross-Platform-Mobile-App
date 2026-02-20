import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { WebWrapper } from '../components/WebWrapper';
import { LanguageProvider } from '../contexts/LanguageContext';
import { NetworkStatus } from '../components/NetworkStatus';
import { StatusBar } from 'expo-status-bar';
import { View, Text } from 'react-native';

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <WebWrapper>
          <StatusBar style="auto" />
          <NetworkStatus />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          </Stack>
        </WebWrapper>
      </AuthProvider>
    </LanguageProvider>
  );
}
