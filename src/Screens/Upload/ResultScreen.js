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

export default function ResultScreen({ navigation, route }) {
  const result = route?.params || {};
  const theme = getTypeTheme(result.corrosionType);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#1A3050" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Model result</Text>
        <Text style={styles.headerSub}>The model predicts corrosion type, not severity.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageCard}>
          {result.imageUrl ? (
            <Image source={{ uri: result.imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="image-outline" size={42} color="#9DB3C8" />
            </View>
          )}
        </View>

        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>PREDICTED CORROSION TYPE</Text>
          <Text style={[styles.resultValue, { color: theme.color }]}>{result.corrosionType || "Unknown"}</Text>
          <View style={[styles.confidenceChip, { backgroundColor: theme.soft }]}>
            <Text style={[styles.confidenceText, { color: theme.color }]}>
              {result.confidence ? `${result.confidence}% confidence` : "Confidence not supplied"}
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <DetailRow icon="location-outline" label="Location" value={result.location || "Not provided"} />
          <DetailRow icon="calendar-outline" label="Saved at" value={result.createdAtLabel || "Just now"} />
          <DetailRow icon="document-text-outline" label="Notes" value={result.notes || "No notes added."} multiline />
          <DetailRow icon="hardware-chip-outline" label="Model source" value={result.modelSource || "backend-model"} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate("MainTabs", { screen: "History" })}
        >
          <Text style={styles.primaryButtonText}>Open history</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function DetailRow({ icon, label, value, multiline }) {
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
  safe: { flex: 1, backgroundColor: "#F4F7FA" },
  header: {
    backgroundColor: "#1A3050",
    paddingTop: 56,
    paddingBottom: 18,
    paddingHorizontal: 20,
  },
  headerTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800" },
  headerSub: { color: "#D9E6F2", marginTop: 6, fontSize: 13, lineHeight: 19 },
  content: { padding: 20, paddingBottom: 100 },
  imageCard: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#D8E3EE",
    height: 220,
    marginBottom: 16,
  },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { flex: 1, alignItems: "center", justifyContent: "center" },
  resultCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  resultLabel: { color: "#5B7FA6", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  resultValue: { fontSize: 30, fontWeight: "900", marginTop: 8, textAlign: "center" },
  confidenceChip: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, marginTop: 12 },
  confidenceText: { fontSize: 13, fontWeight: "800" },
  detailsCard: {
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
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1, paddingRight: 12 },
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
  primaryButton: {
    backgroundColor: "#1A3050",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
});
