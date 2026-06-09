import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

export default function CaptureScreen({ navigation }) {
  const [photoUri, setPhotoUri] = useState(null);
  const [launching, setLaunching] = useState(false);

  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Camera permission required",
        "Allow camera access to take an inspection photo."
      );
      return;
    }

    setLaunching(true);
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    setLaunching(false);

    if (!result.canceled && result.assets?.length) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const usePhoto = () => {
    navigation.navigate("MainTabs", {
      screen: "Upload",
      params: { photoUri },
    });
  };

  const retake = () => setPhotoUri(null);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F1C2E" />

      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={26} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Take photo</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.previewArea}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="camera-outline" size={64} color="#4A6580" />
            <Text style={styles.placeholderText}>No photo taken yet</Text>
          </View>
        )}
      </View>

      <View style={styles.controls}>
        {photoUri ? (
          <>
            <Pressable
              style={[styles.btn, styles.btnSecondary]}
              onPress={retake}
            >
              <Ionicons name="refresh-outline" size={20} color="#1A3050" />
              <Text style={styles.btnSecondaryText}>Retake</Text>
            </Pressable>

            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={usePhoto}>
              <Ionicons name="checkmark-outline" size={20} color="#FFFFFF" />
              <Text style={styles.btnPrimaryText}>Use photo</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            style={[styles.btn, styles.btnPrimary, styles.btnFull]}
            onPress={openCamera}
            disabled={launching}
          >
            {launching ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="camera" size={22} color="#FFFFFF" />
                <Text style={styles.btnPrimaryText}>Open camera</Text>
              </>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F1C2E" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  previewArea: {
    flex: 1,
    margin: 20,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#1A2D45",
  },
  preview: { width: "100%", height: "100%" },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  placeholderText: { color: "#4A6580", fontSize: 15, fontWeight: "600" },
  controls: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 36,
    paddingTop: 8,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 18,
  },
  btnFull: { flex: 1 },
  btnPrimary: { backgroundColor: "#1A3050" },
  btnSecondary: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E3EE",
  },
  btnPrimaryText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  btnSecondaryText: { color: "#1A3050", fontSize: 15, fontWeight: "800" },
});
