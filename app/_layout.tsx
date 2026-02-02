import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { NetworkStatus } from '../components/NetworkStatus';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // Hide splash screen after a short delay
    const timer = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <StatusBar style="auto" />
          <View style={{ flex: 1 }}>
            <NetworkStatus />
            <Stack
              screenOptions={{
                headerShown: false,
              }}
            >
              <Stack.Screen name="(auth)" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
              <Stack.Screen name="premium/upgrade" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="disease-detection" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="crop-recommendation" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="weather" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
              <Stack.Screen name="farmer-connect" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            </Stack>
          </View>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
