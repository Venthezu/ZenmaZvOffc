import { BundleInspector } from '../.rorkai/inspector';
import { RorkErrorBoundary } from '../.rorkai/rork-error-boundary';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "../src/contexts/AuthContext";
import { SplashScreen as CustomSplashScreen } from "../src/screens/SplashScreen";
import { LoginScreen } from "../src/screens/auth/LoginScreen";
import { RegisterScreen } from "../src/screens/auth/RegisterScreen";
import { SetupProfileScreen } from "../src/screens/auth/SetupProfileScreen";
import { LoadingSpinner } from "../src/components/LoadingSpinner";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function AuthNavigator() {
  const { session, user, loading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setShowSplash(false);
        SplashScreen.hideAsync();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  if (showSplash) {
    return <CustomSplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  // User is not authenticated
  if (!session) {
    if (authMode === 'login') {
      return (
        <LoginScreen onSwitchToRegister={() => setAuthMode('register')} />
      );
    } else {
      return (
        <RegisterScreen onSwitchToLogin={() => setAuthMode('login')} />
      );
    }
  }

  // User is authenticated but profile is incomplete
  if (session && (!user?.username || user.username.length < 3)) {
    return <SetupProfileScreen />;
  }

  // User is fully authenticated and set up
  return <BundleInspector><RorkErrorBoundary><RootLayoutNav /></RorkErrorBoundary></BundleInspector>;
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: "modal" }} />
      <Stack.Screen 
        name="downloader" 
        options={{ 
          title: "Downloader",
          headerStyle: styles.headerStyle,
          headerTintColor: styles.headerTintColor.color,
        }} 
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerStyle: {
    backgroundColor: '#12151B',
  },
  headerTintColor: {
    color: '#FFFFFF',
  },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={styles.container}>
        <AuthProvider>
          <AuthNavigator />
          <StatusBar style="light" />
        </AuthProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}