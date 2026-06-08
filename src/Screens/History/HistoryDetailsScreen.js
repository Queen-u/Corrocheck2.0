import React from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const TYPE_THEME = {
  Uniform: { color: "#2563EB", soft: "#DBEAFE" },
  Galvanic: { color: "#7C3AED", soft: "#EDE9FE" },
  Pitting: { color: "#F59E0B", soft: "#FEF3C7" },
  Crevice: { color: "#EF4444", soft: "#FEE2E2" },
  Default: { color: "#64748B", soft: "#E2E8F0" },
};

function getTypeTheme(type) {
  return TYPE_THEME[type] || TYPE_THEME.Default;
}

export default function HistoryDetailsScreen({ navigation, route }) {
  const scan = route?.params?.scan || {};
  const source = route?.params?.source || "History";
  const theme = getTypeTheme(scan.corrosionType);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1A3050" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate("MainTabs", { screen: source })}>
          <Ionicons name="chevron-back-circle-outline" size={30} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inspection details</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageCard}>
          {scan.imageUrl ? (
            <Image source={{ uri: scan.imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={44} color="#9DB3C8" />
              <Text style={styles.imageText}>No image attached</Text>
            </View>
          )}
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>MODEL PREDICTION</Text>
          <Text style={[styles.resultValue, { color: theme.color }]}>{scan.corrosionType || "Unknown type"}</Text>
          <View style={[styles.confidenceChip, { backgroundColor: theme.soft }]}>
            <Text style={[styles.confidenceText, { color: theme.color }]}>
              {scan.confidence ? `${scan.confidence}% confidence` : "Confidence not available"}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <InfoRow icon="location-outline" label="Location" value={scan.location || "Not provided"} />
          <InfoRow icon="calendar-outline" label="Date" value={scan.createdAtLabel || scan.date || "Recently"} />
          <InfoRow icon="document-text-outline" label="Notes" value={scan.notes || "No notes added."} multiline />
          <InfoRow icon="hardware-chip-outline" label="Model source" value={scan.modelSource || "backend-model"} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("MainTabs", { screen: source })}
        >
          <Text style={styles.buttonText}>{source === "Home" ? "Back to Home" : "Back to History"}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value, multiline }) {
  return (
    <View style={[styles.row, multiline && styles.rowMultiline]}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={18} color="#5B7FA6" />
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={[styles.rowValue, multiline && styles.rowValueMultiline]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F4F7FA" },
  header: {
    backgroundColor: "#1A3050",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  content: { padding: 20, paddingBottom: 110 },
  imageCard: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#D8E3EE",
    height: 220,
    marginBottom: 16,
  },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { flex: 1, justifyContent: "center", alignItems: "center" },
  imageText: { marginTop: 8, color: "#5B7FA6", fontSize: 13 },
  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    alignItems: "center",
  },
  resultLabel: { color: "#5B7FA6", fontSize: 12, fontWeight: "700", letterSpacing: 1 },
  resultValue: { fontSize: 28, fontWeight: "900", marginTop: 8 },
  confidenceChip: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, marginTop: 12 },
  confidenceText: { fontSize: 13, fontWeight: "800" },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF3F7",
  },
  rowMultiline: { alignItems: "flex-start" },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1, paddingRight: 14 },
  rowLabel: { color: "#1A3050", fontSize: 14, fontWeight: "700" },
  rowValue: { color: "#5B7FA6", fontSize: 13, flex: 1, textAlign: "right" },
  rowValueMultiline: { textAlign: "right", lineHeight: 18 },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    backgroundColor: "rgba(244,247,250,0.95)",
  },
  button: {
    backgroundColor: "#1A3050",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
});
