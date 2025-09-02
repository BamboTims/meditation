import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { ElevenLabsProvider } from "@elevenlabs/react-native";
import { Stack } from "expo-router";

function RootLayoutWithAuth() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(protected)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(public)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ElevenLabsProvider>
      <ClerkProvider
        tokenCache={tokenCache}
        publishableKey="pk_test_bWFnbmV0aWMtYmVuZ2FsLTY1LmNsZXJrLmFjY291bnRzLmRldiQ"
      >
        <RootLayoutWithAuth />
      </ClerkProvider>
    </ElevenLabsProvider>
  );
}
