import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Catálogo', headerTitleAlign: 'center' }} />
      <Stack.Screen name="product/[id]" options={{ title: 'Detalle', headerTitleAlign: 'center', headerShown: false }} />
      <Stack.Screen name="cart" options={{ title: 'Carrito', headerTitleAlign: 'center', headerShown: false }} />
    </Stack>
  );
}
