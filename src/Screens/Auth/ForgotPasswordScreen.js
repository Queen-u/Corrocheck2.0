import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { sendPasswordResetEmail, fetchSignInMethodsForEmail } from "firebase/auth";
import { auth, firebaseReady } from "../../firebase/firebaseConfig";

// Basic email format validator
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorModal, setErrorModal] = useState({ visible: false, message: "" });

  // Helper to open the error modal with a given message
  const showError = (message) => setErrorModal({ visible: true, message });
  const hideError = () => setErrorModal({ visible: false, message: "" });

const handleSendResetLink = async () => {
    if (!firebaseReady) {
      showError("Firebase is not configured.\nAdd your EXPO_PUBLIC_* env variables first.");
      return;
    }

    if (!email.trim()) {
      showError("Please enter your email address\nbefore requesting a reset link.");
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      showError("That doesn't look like a valid email.\nPlease use the format: name@example.com");
      return;
    }

    try {
      setLoading(true);

      // ✅ ADD THIS BLOCK
      const methods = await fetchSignInMethodsForEmail(auth, email.trim());
      if (methods.length === 0) {
        showError("No account found with this email.\nPlease check and try again.");
        return;
      }
      // ✅ END OF NEW BLOCK

      await sendPasswordResetEmail(auth, email.trim());
      setShowSuccessModal(true);
    } catch (error) {
      showError(error?.message || "Could not send reset link.\nPlease try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowSuccessModal(false);
    navigation.navigate("Login");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={["#0F1C2E", "#1A3050", "#2E5580", "#6B90B5", "#A8C4D8"]}
        locations={[0, 0.2, 0.45, 0.75, 1]}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="mail-unread-outline" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.title}>Forgot password</Text>
            <Text style={styles.subtitle}>
              We will send a reset link to your email.
            </Text>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputRow}>
              <Ionicons name="mail-outline" size={18} color="#90A9C2" />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#90A9C2"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleSendResetLink}
              activeOpacity={0.9}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Send reset link</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.backText}>Back to Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* ── Success Modal ── */}
        <Modal
          visible={showSuccessModal}
          transparent
          animationType="fade"
          onRequestClose={handleModalClose}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={handleModalClose}
          >
            <View style={styles.modalCard}>
              <View style={styles.checkCircle}>
                <Ionicons name="checkmark" size={40} color="#22C55E" />
              </View>
              <Text style={styles.modalTitle}>Done!</Text>
              <Text style={styles.modalMessage}>
                Reset link sent.{"\n"}Check your email.
              </Text>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ── Error Modal ── */}
        <Modal
          visible={errorModal.visible}
          transparent
          animationType="fade"
          onRequestClose={hideError}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={hideError}
          >
            {/* Stop tap propagation so pressing the card doesn't also close */}
            <TouchableOpacity activeOpacity={1}>
              <View style={styles.modalCard}>
                <View style={styles.errorCircle}>
                  <Ionicons name="alert-circle" size={40} color="#EF4444" />
                </View>
                <Text style={[styles.modalTitle, styles.errorTitle]}>
                  Oops!
                </Text>
                <Text style={styles.modalMessage}>{errorModal.message}</Text>
                <TouchableOpacity
                  style={styles.errorButton}
                  onPress={hideError}
                  activeOpacity={0.9}
                >
                  <Text style={styles.errorButtonText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 24 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: "#1A3050",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 18,
  },
  title: {
    color: "#1A3050",
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    color: "#5B7FA6",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 22,
    lineHeight: 20,
  },
  label: { color: "#2E4A6A", fontSize: 13, fontWeight: "600", marginBottom: 8 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#D7E3EE",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 18,
    backgroundColor: "#F8FBFD",
  },
  input: { flex: 1, color: "#19324D", fontSize: 15 },
  button: {
    backgroundColor: "#1A3050",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginBottom: 16,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  backText: { color: "#5B7FA6", textAlign: "center", fontSize: 13 },

  // ── Shared modal styles ──
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingVertical: 36,
    paddingHorizontal: 34,
    alignItems: "center",
    width: 300,
  },
  modalTitle: {
    color: "#1A3050",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
  },
  modalMessage: {
    color: "#5B7FA6",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },

  // ── Success modal specifics ──
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  // ── Error modal specifics ──
  errorCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  errorTitle: { color: "#B91C1C" },
  errorButton: {
    marginTop: 22,
    backgroundColor: "#1A3050",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  errorButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});