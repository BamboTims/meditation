import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const ProtectedLayout = () => {
  return <Stack screenOptions={{ headerShown: false }} />;
};

export default ProtectedLayout;
