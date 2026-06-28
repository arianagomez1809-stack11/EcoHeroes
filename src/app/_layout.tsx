import { Stack } from 'expo-router';
import { IdiomaProvider } from '../context/IdiomaContext';
import { SonidoProvider } from '../context/SonidoContext';

export default function RootLayout() {
  return (
    <IdiomaProvider>
      <SonidoProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="login" />
          <Stack.Screen name="index" />
        </Stack>
      </SonidoProvider>
    </IdiomaProvider>
  );
}