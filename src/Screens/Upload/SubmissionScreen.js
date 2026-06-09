import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { saveInspection } from "../../services/inspectionService";
import { predictCorrosionType } from "../../services/modelService";

export default function SubmissionScreen({ navigation, route }) {
  const { user } = useAuth();
  const [photoUri, setPhotoUri] = useState(null);
  const [manualLocation, setManualLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [showAnalyzing, setShowAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);

  React.useEffect(() => {
    if (route.params?.photoUri) {
      setPhotoUri(route.params.photoUri);
    }
  }, [route.params?.photoUri]);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Allow photo access to upload an inspection image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });

    if (!result.canceled && result.assets?.length) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!user?.uid) {
      Alert.alert("Not signed in", "Please log in before submitting an inspection.");
      return;
    }

    if (!photoUri) {
      Alert.alert("Add a photo", "Choose an inspection image so the model can classify the corrosion.");
      return;
    }

    try {
      setUploading(true);
      setShowAnalyzing(true);

      const prediction = await predictCorrosionType({ photoUri });

      const corrosionType = prediction.corrosionType || "Unknown";
      const confidence = prediction.confidence ?? null;

      const saved = await saveInspection({
        uid: user.uid,
        corrosionType,
        confidence,
        location: manualLocation,
        notes,
        modelSource: prediction.modelSource || "backend-model",
      });

      setShowAnalyzing(false);
      navigation.replace("Results", {
        ...saved,
        imageUri: photoUri,
        location: manualLocation,
        notes,
      });
    } catch (error) {
      setShowAnalyzing(false);
      Alert.alert("Analysis failed", error?.message || "Could not classify the image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A3050" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>New inspection</Text>
        <Text style={styles.headerSub}>Upload a photo and let the model detect the corrosion type.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Pressable style={styles.photoCard} onPress={pickPhoto}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="image-outline" size={42} color="#FFFFFF" />
              <Text style={styles.photoText}>Tap to choose from gallery</Text>
            </View>
          )}
        </Pressable>

        <View style={styles.photoActions}>
          <Pressable
            style={styles.cameraBtn}
            onPress={() => navigation.navigate("Capture")}
          >
            <Ionicons name="camera-outline" size={18} color="#1A3050" />
            <Text style={styles.cameraBtnText}>Take photo instead</Text>
          </Pressable>
          {photoUri && (
            <Pressable style={styles.clearBtn} onPress={() => setPhotoUri(null)}>
              <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
              <Text style={styles.clearBtnText}>Remove</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.helperCard}>
          <Ionicons name="hardware-chip-outline" size={18} color="#1A3050" />
          <Text style={styles.helperText}>
            The model call lives in <Text style={styles.helperBold}>src/services/modelService.js</Text> and hits your backend <Text style={styles.helperBold}>/api/predict</Text> route.
          </Text>
        </View>

        <Text style={styles.label}>Location</Text>
        <View style={styles.inputCard}>
          <TextInput
            placeholder="Optional: pipeline, tank, beam, or area"
            placeholderTextColor="#8AAAC8"
            style={styles.input}
            value={manualLocation}
            onChangeText={setManualLocation}
          />
        </View>

        <Text style={styles.label}>Notes</Text>
        <View style={[styles.inputCard, styles.notesCard]}>
          <TextInput
            placeholder="Add extra observations"
            placeholderTextColor="#8AAAC8"
            style={[styles.input, styles.notesInput]}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSubmit} activeOpacity={0.9}>
          {uploading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Analyze image</Text>}
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showAnalyzing} transparent animationType="fade" onRequestClose={() => {}}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ActivityIndicator size="large" color="#1A3050" />
            <Text style={styles.modalTitle}>Analyzing image</Text>
            <Text style={styles.modalText}>The backend model is classifying the corrosion type now.</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FA" },
  header: {
    backgroundColor: "#1A3050",
    paddingTop: 56,
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  headerTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  headerSub: { color: "#D9E6F2", fontSize: 13, marginTop: 6, lineHeight: 19 },
  body: { padding: 20, paddingBottom: 28 },
  photoCard: {
    backgroundColor: "#7A8FA6",
    borderRadius: 22,
    height: 220,
    overflow: "hidden",
    marginBottom: 14,
  },
  photoPlaceholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  photoText: { color: "#FFFFFF", marginTop: 10, fontSize: 14, fontWeight: "700" },
  photo: { width: "100%", height: "100%" },
  photoActions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  cameraBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D8E3EE",
    paddingVertical: 10,
  },
  cameraBtnText: { color: "#1A3050", fontSize: 13, fontWeight: "700" },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FEE2E2",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  clearBtnText: { color: "#EF4444", fontSize: 13, fontWeight: "700" },
  helperCard: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
  },
  helperText: { color: "#5B7FA6", fontSize: 13, lineHeight: 19, flex: 1 },
  helperBold: { color: "#1A3050", fontWeight: "800" },
  label: { color: "#1A3050", fontSize: 13, fontWeight: "800", marginBottom: 8, marginLeft: 2 },
  inputCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D8E3EE",
    paddingHorizontal: 14,
    marginBottom: 12,
    minHeight: 52,
    justifyContent: "center",
  },
  notesCard: { minHeight: 110, paddingVertical: 12 },
  input: { color: "#1A3050", fontSize: 14 },
  notesInput: { textAlignVertical: "top", minHeight: 90 },
  button: {
    backgroundColor: "#1A3050",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginTop: 6,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.44)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    paddingVertical: 34,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  modalTitle: { color: "#1A3050", fontSize: 18, fontWeight: "800", marginTop: 14 },
  modalText: { color: "#5B7FA6", fontSize: 13, textAlign: "center", marginTop: 8, lineHeight: 19 },
});
