import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { authAssets, ScreenshotScreen } from "../components/Button/AuthLayout";
import { useAuth } from "../context/AuthContext";

export default function SplashScreen({ navigation }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return undefined;

    const timer = setTimeout(() => {
      navigation.replace(user ? "MainTabs" : "Login");
    }, 1200);

    return () => clearTimeout(timer);
  }, [navigation, user, loading]);

  return (
    <ScreenshotScreen source={authAssets.splash}>
      <View
        style={{
          position: "absolute",
          bottom: 50,
          alignSelf: "center",
        }}
      >
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    </ScreenshotScreen>
  );
}
