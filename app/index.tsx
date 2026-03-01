import { useEffect } from "react";
import { router } from "expo-router";
import { useApp } from "@/contexts/AppContext";
import { View } from "react-native";
import { Colors } from "@/constants/colors";

export default function IndexScreen() {
  const { isOnboarded, isAuthenticated } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOnboarded) {
        router.replace("/onboarding");
      } else if (!isAuthenticated) {
        router.replace("/auth");
      } else {
        router.replace("/(tabs)");
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [isOnboarded, isAuthenticated]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.primary }} />
  );
}
