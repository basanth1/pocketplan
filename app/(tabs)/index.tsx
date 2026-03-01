import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { TransactionItem } from "@/components/TransactionItem";
import { DonutChart } from "@/components/DonutChart";
import * as Haptics from "expo-haptics";

function formatBalance(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { profile, balance, transactions, addBalance } = useApp();
  const [showBalance, setShowBalance] = useState(true);
  const [addMoneyModal, setAddMoneyModal] = useState(false);
  const [addAmount, setAddAmount] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const recentTx = transactions.slice(0, 5);

  const spendingByCategory = transactions
    .filter(tx => tx.type === "debit")
    .reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {});

  const topCategories = Object.entries(spendingByCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const totalSpend = Object.values(spendingByCategory).reduce((s, v) => s + v, 0);

  const donutSegments = topCategories.map(([cat]) => ({
    value: spendingByCategory[cat],
    color: Colors.categories[cat as keyof typeof Colors.categories] || Colors.textMuted,
    label: cat,
  }));

  const handleAddMoney = () => {
    const amount = parseFloat(addAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount.");
      return;
    }
    addBalance(amount);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAddMoneyModal(false);
    setAddAmount("");
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <LinearGradient
          colors={["#0A1628", "#1E3A5F"]}
          style={[styles.header, { paddingTop: topInset + 16 }]}
        >
          <View style={styles.topRow}>
            <View>
              <Text style={styles.greeting}>Good morning,</Text>
              <Text style={styles.userName}>{profile?.name || "User"}</Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable onPress={() => router.push("/settings")} style={styles.iconBtn}>
                <Ionicons name="settings-outline" size={22} color="rgba(255,255,255,0.8)" />
              </Pressable>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{profile?.avatar || "U"}</Text>
              </View>
            </View>
          </View>

          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.balanceCard}>
            <LinearGradient
              colors={["rgba(0,212,170,0.15)", "rgba(0,212,170,0.05)"]}
              style={styles.balanceCardBg}
            >
              <View style={styles.balanceCardInner}>
                <View style={styles.balanceLabelRow}>
                  <Text style={styles.balanceLabel}>Total Balance</Text>
                  <Pressable onPress={() => setShowBalance(!showBalance)}>
                    <Ionicons
                      name={showBalance ? "eye-outline" : "eye-off-outline"}
                      size={18}
                      color="rgba(255,255,255,0.6)"
                    />
                  </Pressable>
                </View>
                <Text style={styles.balanceAmount}>
                  {showBalance ? formatBalance(balance) : "₹ ••••••"}
                </Text>
                <Text style={styles.upiId}>{profile?.upiId || "user@pocket"}</Text>

                <View style={styles.balanceStats}>
                  <View style={styles.statItem}>
                    <Ionicons name="arrow-up-circle" size={16} color={Colors.danger} />
                    <Text style={styles.statLabel}>Spent</Text>
                    <Text style={styles.statValue}>₹{totalSpend.toLocaleString("en-IN")}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Ionicons name="arrow-down-circle" size={16} color={Colors.accent} />
                    <Text style={styles.statLabel}>Received</Text>
                    <Text style={styles.statValue}>
                      ₹{transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0).toLocaleString("en-IN")}
                    </Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.quickActions}>
            {[
              { icon: "qr-code", label: "Scan & Pay", color: Colors.accent, onPress: () => router.push("/scan") },
              { icon: "download", label: "Receive", color: Colors.blue, onPress: () => router.push("/receive") },
              { icon: "add-circle", label: "Add Money", color: Colors.purple, onPress: () => setAddMoneyModal(true) },
              { icon: "send", label: "History", color: Colors.orange, onPress: () => router.push("/(tabs)/transactions") },
            ].map((action, i) => (
              <Pressable
                key={i}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); action.onPress(); }}
                style={({ pressed }) => [styles.quickAction, pressed && { opacity: 0.75, transform: [{ scale: 0.94 }] }]}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + "25" }]}>
                  <Ionicons name={action.icon as any} size={22} color={action.color} />
                </View>
                <Text style={styles.quickActionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </Animated.View>
        </LinearGradient>

        <View style={styles.body}>
          {donutSegments.length > 0 && (
            <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.spendingCard}>
              <LinearGradient colors={["#111E33", "#0D1829"]} style={styles.spendingCardBg}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Monthly Spending</Text>
                  <Pressable onPress={() => router.push("/(tabs)/analytics")}>
                    <Text style={styles.seeAll}>View All</Text>
                  </Pressable>
                </View>
                <View style={styles.spendingContent}>
                  <DonutChart
                    segments={donutSegments}
                    size={160}
                    strokeWidth={26}
                    centerText={`₹${Math.round(totalSpend / 1000)}K`}
                    centerSubtext="total spend"
                  />
                  <View style={styles.legend}>
                    {topCategories.map(([cat, val]) => (
                      <View key={cat} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: Colors.categories[cat as keyof typeof Colors.categories] || Colors.textMuted }]} />
                        <Text style={styles.legendLabel}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</Text>
                        <Text style={styles.legendValue}>₹{val.toLocaleString("en-IN")}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          <View style={styles.txSection}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: Colors.textPrimary }]}>Recent Activity</Text>
              <Pressable onPress={() => router.push("/(tabs)/transactions")}>
                <Text style={styles.seeAll}>See all</Text>
              </Pressable>
            </View>

            {recentTx.map((tx, i) => (
              <Animated.View key={tx.id} entering={FadeInDown.delay(100 * i).duration(350)}>
                <TransactionItem
                  transaction={tx}
                  dark={false}
                  onPress={(tx) => {}}
                />
              </Animated.View>
            ))}

            {recentTx.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No transactions yet</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <Modal visible={addMoneyModal} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setAddMoneyModal(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Add Money to Wallet</Text>
            <Text style={styles.modalSub}>Current balance: {formatBalance(balance)}</Text>
            <View style={styles.presets}>
              {[500, 1000, 2000, 5000].map(amt => (
                <Pressable
                  key={amt}
                  onPress={() => setAddAmount(amt.toString())}
                  style={[styles.presetBtn, addAmount === amt.toString() && styles.presetSelected]}
                >
                  <Text style={[styles.presetText, addAmount === amt.toString() && { color: Colors.accent }]}>
                    ₹{amt.toLocaleString("en-IN")}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={styles.amountInput}
              placeholder="Enter amount"
              placeholderTextColor={Colors.textMuted}
              value={addAmount}
              onChangeText={setAddAmount}
              keyboardType="numeric"
            />
            <Pressable onPress={handleAddMoney} style={styles.addBtn}>
              <Text style={styles.addBtnText}>Add Money</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  greeting: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.55)" },
  userName: { fontSize: 22, fontFamily: "DMSans_700Bold", color: "#fff", letterSpacing: -0.3 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.accent + "30", borderWidth: 2, borderColor: Colors.accent, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 16, fontFamily: "DMSans_700Bold", color: Colors.accent },
  balanceCard: { marginBottom: 24 },
  balanceCardBg: { borderRadius: 24, borderWidth: 1, borderColor: "rgba(0,212,170,0.2)" },
  balanceCardInner: { padding: 24, gap: 8 },
  balanceLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  balanceLabel: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.55)", letterSpacing: 0.5 },
  balanceAmount: { fontSize: 38, fontFamily: "DMSans_700Bold", color: "#FFFFFF", letterSpacing: -1 },
  upiId: { fontSize: 13, fontFamily: "DMSans_400Regular", color: Colors.accent, marginBottom: 8 },
  balanceStats: { flexDirection: "row", alignItems: "center", gap: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)" },
  statItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  statLabel: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  statValue: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  statDivider: { width: 1, height: 20, backgroundColor: "rgba(255,255,255,0.1)" },
  quickActions: { flexDirection: "row", justifyContent: "space-between" },
  quickAction: { alignItems: "center", gap: 8 },
  quickActionIcon: { width: 56, height: 56, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  quickActionLabel: { fontSize: 11, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.7)" },
  body: { padding: 20, gap: 16 },
  spendingCard: { marginBottom: 4 },
  spendingCardBg: { borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  spendingContent: { flexDirection: "row", alignItems: "center", gap: 20, paddingHorizontal: 20, paddingBottom: 20 },
  legend: { flex: 1, gap: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.75)" },
  legendValue: { fontSize: 13, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  txSection: {},
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingTop: 8 },
  sectionTitle: { fontSize: 18, fontFamily: "DMSans_700Bold", color: "#FFFFFF" },
  seeAll: { fontSize: 13, fontFamily: "DMSans_500Medium", color: Colors.accent },
  emptyState: { alignItems: "center", gap: 10, paddingVertical: 32 },
  emptyText: { fontSize: 14, fontFamily: "DMSans_400Regular", color: Colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalSheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, gap: 16 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: "center", marginBottom: 8 },
  modalTitle: { fontSize: 22, fontFamily: "DMSans_700Bold", color: Colors.textPrimary },
  modalSub: { fontSize: 14, fontFamily: "DMSans_400Regular", color: Colors.textSecondary },
  presets: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  presetBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  presetSelected: { borderColor: Colors.accent, backgroundColor: Colors.accent + "15" },
  presetText: { fontSize: 14, fontFamily: "DMSans_500Medium", color: Colors.textSecondary },
  amountInput: { backgroundColor: Colors.background, borderRadius: 14, padding: 16, fontSize: 20, fontFamily: "DMSans_600SemiBold", color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  addBtn: { backgroundColor: Colors.accent, borderRadius: 14, padding: 16, alignItems: "center" },
  addBtnText: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: "#fff" },
});
