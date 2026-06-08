import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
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
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, firebaseReady } from "../../firebase/firebaseConfig";

export default function SignUpScreen({ navigation }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!firebaseReady) {
      Alert.alert("Firebase not configured", "Add your Firebase values in the EXPO_PUBLIC_* env variables first.");
      return;
    }

    if (!fullName || !email || !password || !confirmPassword) {
      Alert.alert("Missing details", "Fill in all the fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credential.user, { displayName: fullName.trim() });

      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        role: "Inspector",
        createdAt: serverTimestamp(),
      });

      navigation.replace("MainTabs");
    } catch (error) {
      Alert.alert("Sign up failed", error?.message || "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="light-content" backgroundColor="#3D5A7A" />
      <LinearGradient
        colors={["#0F1C2E", "#1A3050", "#2E5580", "#6B90B5", "#A8C4D8"]}
        locations={[0, 0.2, 0.45, 0.75, 1]}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View style={styles.badge}>
              <Ionicons name="person-add" size={28} color="#FFFFFF" />
            </View>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Set up your inspection profile once and sync it to Firebase.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Full name</Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={18} color="#90A9C2" />
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#90A9C2"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>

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

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputRow}>
              <Ionicons name="lock-closed-outline" size={18} color="#90A9C2" />
              <TextInput
                style={styles.input}
                placeholder="Create a password"
                placeholderTextColor="#90A9C2"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
                <Ionicons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={18}
                  color="#90A9C2"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirm password</Text>
            <View style={styles.inputRow}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#90A9C2" />
              <TextInput
                style={styles.input}
                placeholder="Repeat your password"
                placeholderTextColor="#90A9C2"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword((prev) => !prev)}>
                <Ionicons
                  name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                  size={18}
                  color="#90A9C2"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleSignUp} activeOpacity={0.9}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Sign Up</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkRow} onPress={() => navigation.navigate("Login")}>
              <Text style={styles.linkTextMuted}>Already have an account? </Text>
              <Text style={styles.linkText}>Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 24 },
  hero: { alignItems: "center", marginBottom: 24 },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: { color: "#FFFFFF", fontSize: 28, fontWeight: "800", letterSpacing: 0.4 },
  subtitle: { color: "#E4EEF7", fontSize: 14, textAlign: "center", marginTop: 8, lineHeight: 20 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  label: { color: "#2E4A6A", fontSize: 13, fontWeight: "600", marginBottom: 8, marginTop: 8 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#D7E3EE",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 12,
    backgroundColor: "#F8FBFD",
  },
  input: { flex: 1, color: "#19324D", fontSize: 15 },
  button: {
    backgroundColor: "#1A3050",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginTop: 6,
    marginBottom: 16,
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  linkRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  linkTextMuted: { color: "#5B7FA6", fontSize: 13 },
  linkText: { color: "#1A3050", fontSize: 13, fontWeight: "700" },
});
