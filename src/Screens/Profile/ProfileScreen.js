import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { updateProfile } from "firebase/auth";
import { auth } from "../../firebase/firebaseConfig";
import { useAuth } from "../../context/AuthContext";
import { updateUserProfile, getCurrentUserName } from "../../services/inspectionService";

export default function ProfileScreen({ navigation }) {
  const { user, profile, logout } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.fullName || user?.displayName || "");
    setEmail(profile?.email || user?.email || "");
  }, [profile, user]);

  const handleSave = async () => {
    if (!user?.uid) return;
    try {
      setSaving(true);
      if (!auth.currentUser) {
        throw new Error("No signed-in user found.");
      }
      await updateProfile(auth.currentUser, { displayName: fullName.trim() });
      await updateUserProfile(user.uid, {
        fullName: fullName.trim(),
      });
      Alert.alert("Saved", "Your profile was updated.");
    } catch (error) {
      Alert.alert("Update failed", error?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

const handleLogout = async () => {
  try {
    await logout();

    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });

  } catch (error) {
    console.log(error);
  }
};

  const displayName = getCurrentUserName(user, profile);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#1A3050" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person-outline" size={64} color="#FFFFFF" />
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{email || "No email available"}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Full name</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
              placeholder="Your full name"
              placeholderTextColor="#8AAAC8"
            />
          </View>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={email}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#8AAAC8"
              editable={false}
            />
          </View>

          <TouchableAction label={saving ? "Saving..." : "Save profile"} icon="save-outline" onPress={handleSave} disabled={saving} />
          <TouchableAction label="Logout" icon="exit-outline" onPress={handleLogout} destructive />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TouchableAction({ label, icon, onPress, destructive, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.actionButton,
        destructive && styles.actionButtonDestructive,
        pressed && !disabled && { opacity: 0.82 },
      ]}
    >
      {disabled ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <>
          <Text style={styles.actionText}>{label}</Text>
          <Ionicons name={icon} size={18} color="#FFFFFF" />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0F1C2E" },
  scroll: { padding: 20, paddingBottom: 30 },
  hero: { alignItems: "center", marginTop: 18, marginBottom: 20 },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#1A3050",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  name: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  email: { color: "#9DB3C8", fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
  },
  label: { color: "#2E4A6A", fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 8 },
  inputRow: {
    borderWidth: 1,
    borderColor: "#D7E3EE",
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
    justifyContent: "center",
    backgroundColor: "#F8FBFD",
    marginBottom: 10,
  },
  input: { color: "#19324D", fontSize: 15 },
  actionButton: {
    backgroundColor: "#1A3050",
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 14,
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  actionButtonDestructive: { backgroundColor: "#B42318" },
  actionText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
});
