import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import {
  getCurrentUserName,
  subscribeToRecentInspections,
} from "../../services/inspectionService";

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

export default function HomeScreen({ navigation }) {
  const { user, profile } = useAuth();
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);

  const name = getCurrentUserName(user, profile);

  useEffect(() => {
    if (!user?.uid) {
      setInspections([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const unsubscribe = subscribeToRecentInspections(user.uid, (items) => {
      setInspections(items);
      setLoading(false);
    });

    return unsubscribe;
  }, [user?.uid]);

  const summary = useMemo(() => {
    const counts = { total: inspections.length, Uniform: 0, Galvanic: 0, Pitting: 0, Crevice: 0 };
    inspections.forEach((item) => {
      if (counts[item.corrosionType] !== undefined) {
        counts[item.corrosionType] += 1;
      }
    });
    return counts;
  }, [inspections]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F1C2E" />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.kicker}>{greeting()}</Text>
            <Text style={styles.userName}>{name}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate("Profile")}
          >
            <Ionicons name="person-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Corrosion scans</Text>
          <Text style={styles.heroSubtitle}>
            Firebase keeps each inspection attached to the signed-in user.
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => navigation.navigate("Upload")}
          >
            <Ionicons name="scan-outline" size={18} color="#FFFFFF" />
            <Text style={styles.ctaText}>New Inspection</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{summary.total}</Text>
            <Text style={styles.summaryLabel}>Total scans</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{summary.Uniform}</Text>
            <Text style={styles.summaryLabel}>Uniform</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{summary.Galvanic}</Text>
            <Text style={styles.summaryLabel}>Galvanic</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{summary.Pitting + summary.Crevice}</Text>
            <Text style={styles.summaryLabel}>Other types</Text>
          </View>
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Recent inspections</Text>
          <TouchableOpacity onPress={() => navigation.navigate("History")}>
            <Text style={styles.sectionLink}>View all</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color="#1A3050" />
            <Text style={styles.stateText}>Loading your scans...</Text>
          </View>
        ) : inspections.length === 0 ? (
          <View style={styles.stateBox}>
            <Ionicons name="scan-outline" size={42} color="#8AAAC8" />
            <Text style={styles.stateText}>No inspections yet.</Text>
            <Text style={styles.stateSubtext}>Run your first scan to populate Firebase history.</Text>
          </View>
        ) : (
          inspections.map((item) => {
            const theme = getTypeTheme(item.corrosionType);
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.scanCard}
                onPress={() => navigation.navigate("HistoryDetails", { scan: item, source: "Home" })}
              >
                <View style={[styles.scanAccent, { backgroundColor: theme.color }]} />
                <View style={styles.scanBody}>
                  <Text style={styles.scanType}>{item.corrosionType || "Unknown type"}</Text>
                  <Text style={styles.scanLocation} numberOfLines={1}>
                    {item.location || "Location not provided"}
                  </Text>
                  <Text style={styles.scanDate}>{item.createdAtLabel || item.date || "Recently"}</Text>
                </View>
                <View style={[styles.typeChip, { backgroundColor: theme.soft }]}>
                  <Text style={[styles.typeChipText, { color: theme.color }]}>
                    {item.confidence ? `${item.confidence}%` : "—"}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <View style={{ height: 28 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F7FA" },
  header: {
    backgroundColor: "#0F1C2E",
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  kicker: { color: "#9DB3C8", fontSize: 13 },
  userName: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  heroCard: {
    backgroundColor: "#1A3050",
    borderRadius: 24,
    padding: 20,
  },
  heroTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  heroSubtitle: { color: "#D9E6F2", fontSize: 13, marginTop: 8, lineHeight: 19 },
  ctaButton: {
    marginTop: 16,
    backgroundColor: "#2E5580",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ctaText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 18 },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
    marginBottom: 20,
  },
  summaryCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    minHeight: 92,
    justifyContent: "space-between",
  },
  summaryNumber: { color: "#1A3050", fontSize: 28, fontWeight: "800" },
  summaryLabel: { color: "#5B7FA6", fontSize: 13, marginTop: 8 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { color: "#1A3050", fontSize: 17, fontWeight: "800" },
  sectionLink: { color: "#5B7FA6", fontSize: 13 },
  scanCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    marginBottom: 12,
    overflow: "hidden",
  },
  scanAccent: { width: 6, alignSelf: "stretch" },
  scanBody: { flex: 1, paddingHorizontal: 14, paddingVertical: 14 },
  scanType: { color: "#1A3050", fontSize: 15, fontWeight: "800" },
  scanLocation: { color: "#5B7FA6", fontSize: 13, marginTop: 4 },
  scanDate: { color: "#8AAAC8", fontSize: 12, marginTop: 4 },
  typeChip: {
    minWidth: 54,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 12,
    alignItems: "center",
  },
  typeChipText: { fontSize: 13, fontWeight: "800" },
  stateBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 18,
    alignItems: "center",
    marginBottom: 12,
  },
  stateText: { color: "#1A3050", fontSize: 15, fontWeight: "700", marginTop: 12, textAlign: "center" },
  stateSubtext: { color: "#5B7FA6", fontSize: 13, textAlign: "center", marginTop: 6, lineHeight: 18 },
});
