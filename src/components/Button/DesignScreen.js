import { Image, ImageBackground, Pressable, StyleSheet, TextInput, View } from "react-native";

export const designAssets = {
  emptyHistory: require("../../../docs/designs/screens/History Screen.png"),
  error: require("../../../docs/designs/screens/Home Screen.png"),
  history: require("../../../docs/designs/screens/History Screen.png"),
  historyDetails: require("../../../docs/designs/screens/History Details Screen.png"),
  home: require("../../../docs/designs/screens/Home Screen.png"),
  loading: require("../../../docs/designs/screens/Splash Screen.png"),
  profile: require("../../../docs/designs/screens/Profile screen.png"),
  results: require("../../../docs/designs/screens/Results Screen.png"),
  selectType: require("../../../docs/designs/screens/Upload Screen.png"),
  success: require("../../../docs/designs/screens/Home Screen.png"),
  upload: require("../../../docs/designs/screens/Upload Screen.png"),
};

export function ImageScreen({ children, source }) {
  return (
    <View style={styles.screen}>
      <ImageBackground fadeDuration={0} resizeMode="stretch" source={source} style={styles.image}>
        {children}
      </ImageBackground>
    </View>
  );
}

export function DesignImage({ source, style }) {
  return <Image fadeDuration={0} resizeMode="stretch" source={source} style={style} />;
}

export function HitBox({ onPress, style }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.hitBox, style, pressed && styles.pressed]} />;
}

export function OverlayInput({ multiline, onChangeText, secureTextEntry, style, value }) {
  return (
    <TextInput
      autoCapitalize="none"
      multiline={multiline}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      style={[styles.input, style]}
      value={value}
    />
  );
}

export function box(left, top, width, height) {
  return {
    height: `${height}%`,
    left: `${left}%`,
    top: `${top}%`,
    width: `${width}%`,
  };
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#d7d7d7",
    flex: 1,
    overflow: "hidden",
  },
  image: {
    flex: 1,
  },
  hitBox: {
    position: "absolute",
  },
  input: {
    color: "#c1cede",
    fontSize: 14,
    padding: 0,
    paddingHorizontal: 10,
    position: "absolute",
    textAlignVertical: "top",
  },
  pressed: {
    opacity: 0.72,
  },
});
