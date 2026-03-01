import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp, Transaction } from "@/contexts/AppContext";
import { TransactionItem } from "@/components/TransactionItem";
import * as Haptics from "expo-haptics";

const CATEGORIES = ["all", "food", "transport", "shopping", "entertainment", "health", "bills", "income", "other"] as const;
type Category = typeof CATEGORIES[number];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const { transactions } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return transactions;
    return transactions.filter(tx => tx.category === selectedCategory);
  }, [transactions, selectedCategory]);

  const grouped = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filtered.forEach(tx => {
      const dateKey = new Date(tx.date).toDateString();
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(tx);
    });
    return Object.entries(groups).sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
  }, [filtered]);

  const totalAmount = filtered.reduce((sum, tx) => {
    return tx.type === "debit" ? sum - tx.amount : sum + tx.amount;
  }, 0);

  return (
    <View style={[styles.container]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={styles.title}>Transactions</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-up" size={14} color={Colors.danger} />
            <Text style={styles.summaryLabel}>Debits</Text>
            <Text style={[styles.summaryValue, { color: Colors.danger }]}>
              ₹{filtered.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0).toLocaleString("en-IN")}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Ionicons name="arrow-down" size={14} color={Colors.accent} />
            <Text style={styles.summaryLabel}>Credits</Text>
            <Text style={[styles.summaryValue, { color: Colors.accent }]}>
              ₹{filtered.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0).toLocaleString("en-IN")}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Net</Text>
            <Text style={[styles.summaryValue, { color: totalAmount >= 0 ? Colors.accent : Colors.danger }]}>
              {totalAmount >= 0 ? "+" : ""}₹{Math.abs(totalAmount).toLocaleString("en-IN")}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filters}
      >
        {CATEGORIES.map(cat => (
          <Pressable
            key={cat}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedCategory(cat); }}
            style={[styles.chip, selectedCategory === cat && styles.chipActive]}
          >
            {cat !== "all" && (
              <View style={[styles.chipDot, { backgroundColor: Colors.categories[cat as keyof typeof Colors.categories] || Colors.textMuted }]} />
            )}
            <Text style={[styles.chipText, selectedCategory === cat && styles.chipTextActive]}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 20 }}
      >
        {grouped.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No transactions</Text>
            <Text style={styles.emptyText}>No {selectedCategory !== "all" ? selectedCategory : ""} transactions found</Text>
          </View>
        )}

        {grouped.map(([dateKey, txs]) => (
          <Animated.View key={dateKey} entering={FadeInDown.duration(300)}>
            <View style={styles.dateHeader}>
              <Text style={styles.dateText}>{new Date(dateKey).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</Text>
              <View style={styles.dateLine} />
            </View>
            {txs.map(tx => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                dark={false}
                onPress={(t) => setSelectedTx(t)}
              />
            ))}
          </Animated.View>
        ))}
      </ScrollView>

      <Modal visible={!!selectedTx} transparent animationType="slide" onRequestClose={() => setSelectedTx(null)}>
        {selectedTx && (
          <Pressable style={styles.overlay} onPress={() => setSelectedTx(null)}>
            <View style={styles.detailSheet}>
              <View style={styles.sheetHandle} />
              <View style={[
                styles.txTypeIcon,
                { backgroundColor: selectedTx.type === "credit" ? Colors.accent + "20" : Colors.danger + "20" }
              ]}>
                <Ionicons
                  name={selectedTx.type === "credit" ? "arrow-down-circle" : "arrow-up-circle"}
                  size={40}
                  color={selectedTx.type === "credit" ? Colors.accent : Colors.danger}
                />
              </View>
              <Text style={styles.txAmount}>
                {selectedTx.type === "credit" ? "+" : "−"}₹{selectedTx.amount.toLocaleString("en-IN")}
              </Text>
              <Text style={styles.txMerchant}>{selectedTx.merchant}</Text>
              <Text style={[styles.txStatus, { color: Colors.accent }]}>Completed</Text>

              <View style={styles.txDetails}>
                {[
                  { label: "UTR Number", value: selectedTx.utrNumber },
                  { label: "Date", value: formatDate(selectedTx.date) },
                  { label: "Time", value: formatTime(selectedTx.date) },
                  { label: "Category", value: selectedTx.category.charAt(0).toUpperCase() + selectedTx.category.slice(1) },
                  ...(selectedTx.upiId ? [{ label: "UPI ID", value: selectedTx.upiId }] : []),
                  ...(selectedTx.note ? [{ label: "Note", value: selectedTx.note }] : []),
                ].map(({ label, value }) => (
                  <View key={label} style={styles.txDetailRow}>
                    <Text style={styles.txDetailLabel}>{label}</Text>
                    <Text style={styles.txDetailValue}>{value}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Pressable>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: Colors.primary },
  title: { fontSize: 28, fontFamily: "DMSans_700Bold", color: "#fff", marginBottom: 16, letterSpacing: -0.5 },
  summaryRow: { flexDirection: "row", gap: 12, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 16, padding: 14 },
  summaryItem: { flex: 1, alignItems: "center", gap: 4 },
  summaryDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  summaryLabel: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  summaryValue: { fontSize: 14, fontFamily: "DMSans_700Bold" },
  filtersScroll: { backgroundColor: Colors.primary, maxHeight: 60 },
  filters: { paddingHorizontal: 20, paddingBottom: 16, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.08)", flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  chipActive: { backgroundColor: Colors.accent + "25", borderColor: Colors.accent },
  chipDot: { width: 7, height: 7, borderRadius: 3.5 },
  chipText: { fontSize: 13, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.6)" },
  chipTextActive: { color: Colors.accent },
  dateHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 20, marginBottom: 10 },
  dateText: { fontSize: 13, fontFamily: "DMSans_600SemiBold", color: Colors.textSecondary, flexShrink: 0 },
  dateLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  emptyState: { alignItems: "center", gap: 12, paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: Colors.textSecondary },
  emptyText: { fontSize: 14, fontFamily: "DMSans_400Regular", color: Colors.textMuted },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  detailSheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, alignItems: "center", gap: 8 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, marginBottom: 8 },
  txTypeIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  txAmount: { fontSize: 36, fontFamily: "DMSans_700Bold", color: Colors.textPrimary, letterSpacing: -1 },
  txMerchant: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: Colors.textPrimary },
  txStatus: { fontSize: 13, fontFamily: "DMSans_500Medium", marginBottom: 8 },
  txDetails: { width: "100%", gap: 0, borderRadius: 16, overflow: "hidden", backgroundColor: Colors.background },
  txDetailRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  txDetailLabel: { fontSize: 14, fontFamily: "DMSans_400Regular", color: Colors.textSecondary },
  txDetailValue: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: Colors.textPrimary, maxWidth: "60%", textAlign: "right" },
});
