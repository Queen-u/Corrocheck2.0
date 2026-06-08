import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { subscribeToInspections } from "../../services/inspectionService";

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

function InspectionCard({ item, onPress }) {
  const theme = getTypeTheme(item.corrosionType);

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={[styles.accent, { backgroundColor: theme.color }]} />
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.corrosionType || "Unknown type"}</Text>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {item.location || "Location not provided"}
        </Text>
        <Text style={styles.cardDate}>{item.createdAtLabel || item.date || "Recently"}</Text>
      </View>
      <View style={[styles.chip, { backgroundColor: theme.soft }]}>
        <Text style={[styles.chipText, { color: theme.color }]}>
          {item.confidence ? `${item.confidence}%` : "—"}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HistoryScreen({ navigation }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [queryText, setQueryText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setItems([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const unsubscribe = subscribeToInspections(user.uid, (scans) => {
      setItems(scans);
      setLoading(false);
    }, 40);

    return unsubscribe;
  }, [user?.uid]);

  const filteredItems = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      return (
        item.corrosionType?.toLowerCase().includes(q) ||
        item.location?.toLowerCase().includes(q) ||
        item.notes?.toLowerCase().includes(q)
      );
    });
  }, [items, queryText]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#1A3050" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>History</Text>
        <Text style={styles.headerSub}>All scans saved to Firebase</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color="#8AAAC8" />
        <TextInput
          placeholder="Search by type, location, or note"
          placeholderTextColor="#8AAAC8"
          style={styles.searchInput}
          value={queryText}
          onChangeText={setQueryText}
        />
      </View>

      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color="#1A3050" />
          <Text style={styles.emptyText}>Loading scans...</Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="archive-outline" size={44} color="#8AAAC8" />
          <Text style={styles.emptyText}>No matching inspections found.</Text>
          <Text style={styles.emptySubtext}>Your Firebase scans will appear here once you submit them.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredItems.map((item) => (
            <InspectionCard
              key={item.id}
              item={item}
              onPress={(scan) => navigation.navigate("HistoryDetails", { scan, source: "History" })}
            />
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F4F7FA" },
  header: {
    backgroundColor: "#1A3050",
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  headerTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "800" },
  headerSub: { color: "#D9E6F2", marginTop: 4, fontSize: 13 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: -14,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1,
    borderColor: "#D8E3EE",
  },
  searchInput: { flex: 1, color: "#1A3050", marginLeft: 10, fontSize: 14 },
  list: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 12,
  },
  cardPressed: { opacity: 0.9 },
  accent: { width: 6, alignSelf: "stretch" },
  cardBody: { flex: 1, paddingHorizontal: 14, paddingVertical: 14 },
  cardTitle: { color: "#1A3050", fontSize: 15, fontWeight: "800" },
  cardMeta: { color: "#5B7FA6", fontSize: 13, marginTop: 4 },
  cardDate: { color: "#8AAAC8", fontSize: 12, marginTop: 4 },
  chip: {
    minWidth: 54,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 12,
    alignItems: "center",
  },
  chipText: { fontSize: 13, fontWeight: "800" },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  emptyText: { color: "#1A3050", fontSize: 16, fontWeight: "800", marginTop: 14, textAlign: "center" },
  emptySubtext: { color: "#5B7FA6", fontSize: 13, marginTop: 8, textAlign: "center", lineHeight: 18 },
});
