/**
 * Auth Layout Component for Candle System
 * 
 * This component sets up the authentication screens navigation
 * including login and register pages.
 */
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
