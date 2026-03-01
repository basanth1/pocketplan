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
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp, Goal } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

function GoalCard({ goal, onAddMoney, onDelete }: { goal: Goal; onAddMoney: () => void; onDelete: () => void }) {
  const progress = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
  const remaining = goal.targetAmount - goal.savedAmount;
  const monthsLeft = remaining > 0 ? Math.ceil(remaining / Math.max(goal.monthlyContribution, 1)) : 0;

  const iconMap: Record<string, string> = {
    emergency: "shield-checkmark",
    travel: "airplane",
    education: "school",
    custom: "flag",
  };
  const colorMap: Record<string, string> = {
    emergency: Colors.accent,
    travel: Colors.blue,
    education: Colors.purple,
    custom: Colors.orange,
  };

  const color = colorMap[goal.type] || Colors.accent;

  return (
    <Animated.View entering={FadeInDown.duration(350)} style={styles.goalCard}>
      <LinearGradient colors={["#111E33", "#0D1829"]} style={styles.goalCardBg}>
        <View style={styles.goalCardContent}>
          <View style={styles.goalHeader}>
            <View style={[styles.goalIcon, { backgroundColor: color + "25" }]}>
              <Ionicons name={iconMap[goal.type] as any} size={22} color={color} />
            </View>
            <View style={styles.goalInfo}>
              <Text style={styles.goalName}>{goal.name}</Text>
              <Text style={styles.goalType}>{goal.type.charAt(0).toUpperCase() + goal.type.slice(1)}</Text>
            </View>
            <Pressable onPress={onDelete} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={18} color="rgba(255,255,255,0.4)" />
            </Pressable>
          </View>

          <View style={styles.goalAmounts}>
            <View>
              <Text style={styles.goalSaved}>₹{goal.savedAmount.toLocaleString("en-IN")}</Text>
              <Text style={styles.goalTarget}>of ₹{goal.targetAmount.toLocaleString("en-IN")}</Text>
            </View>
            <View style={styles.goalProgressPct}>
              <Text style={[styles.goalPctText, { color }]}>{Math.round(progress)}%</Text>
            </View>
          </View>

          <View style={styles.progressBg}>
            <Animated.View
              style={[
                styles.progressFill,
                { width: `${Math.min(progress, 100)}%`, backgroundColor: color },
              ]}
            />
          </View>

          <View style={styles.goalFooter}>
            <View style={styles.goalMeta}>
              <Ionicons name="calendar-outline" size={13} color="rgba(255,255,255,0.4)" />
              <Text style={styles.goalMetaText}>
                {monthsLeft > 0 ? `${monthsLeft} months to go` : "Goal achieved!"}
              </Text>
            </View>
            <View style={styles.goalMeta}>
              <Ionicons name="trending-up" size={13} color={color} />
              <Text style={[styles.goalMetaText, { color }]}>
                ₹{goal.monthlyContribution.toLocaleString("en-IN")}/mo
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onAddMoney}
            style={({ pressed }) => [styles.addMoneyBtn, { backgroundColor: color + "20", borderColor: color + "40" }, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="add-circle-outline" size={16} color={color} />
            <Text style={[styles.addMoneyText, { color }]}>Add to Goal</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const GOAL_TYPES = [
  { type: "emergency", label: "Emergency", icon: "shield-checkmark", color: Colors.accent },
  { type: "travel", label: "Travel", icon: "airplane", color: Colors.blue },
  { type: "education", label: "Education", icon: "school", color: Colors.purple },
  { type: "custom", label: "Custom", icon: "flag", color: Colors.orange },
] as const;

export default function GoalsScreen() {
  const insets = useSafeAreaInsets();
  const { goals, addGoal, updateGoal, deleteGoal, addTransaction } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [showAddMoney, setShowAddMoney] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState("");
  const [formType, setFormType] = useState<Goal["type"]>("emergency");
  const [formName, setFormName] = useState("");
  const [formTarget, setFormTarget] = useState("");
  const [formMonthly, setFormMonthly] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);

  const handleCreate = () => {
    const name = formName.trim() || GOAL_TYPES.find(g => g.type === formType)?.label || "Goal";
    const target = parseFloat(formTarget);
    const monthly = parseFloat(formMonthly);
    if (isNaN(target) || target <= 0) { Alert.alert("Invalid", "Enter a valid target amount."); return; }
    if (isNaN(monthly) || monthly <= 0) { Alert.alert("Invalid", "Enter a valid monthly contribution."); return; }

    addGoal({
      name,
      type: formType,
      targetAmount: target,
      savedAmount: 0,
      monthlyContribution: monthly,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowCreate(false);
    setFormName(""); setFormTarget(""); setFormMonthly("");
  };

  const handleAddMoney = (goalId: string) => {
    const amount = parseFloat(addAmount);
    if (isNaN(amount) || amount <= 0) { Alert.alert("Invalid", "Enter a valid amount."); return; }
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;
    updateGoal(goalId, { savedAmount: goal.savedAmount + amount });
    addTransaction({ type: "debit", amount, merchant: goal.name, category: "other" });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAddMoney(null);
    setAddAmount("");
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#0A1628", "#1E3A5F"]} style={[styles.header, { paddingTop: topInset + 16 }]}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Goals</Text>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowCreate(true); }}
            style={styles.addBtn}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Saved</Text>
            <Text style={[styles.summaryValue, { color: Colors.accent }]}>₹{totalSaved.toLocaleString("en-IN")}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Target</Text>
            <Text style={styles.summaryValue}>₹{totalTarget.toLocaleString("en-IN")}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Goals</Text>
            <Text style={styles.summaryValue}>{goals.length}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 120, gap: 16 }}>
        {goals.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="flag-outline" size={52} color="rgba(255,255,255,0.2)" />
            <Text style={styles.emptyTitle}>No goals yet</Text>
            <Text style={styles.emptyText}>Create your first financial goal to start saving with purpose</Text>
            <Pressable onPress={() => setShowCreate(true)} style={styles.emptyBtn}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.emptyBtnText}>Create Goal</Text>
            </Pressable>
          </View>
        )}

        {goals.map(goal => (
          <GoalCard
            key={goal.id}
            goal={goal}
            onAddMoney={() => { setShowAddMoney(goal.id); setAddAmount(""); }}
            onDelete={() => {
              Alert.alert("Delete Goal", `Delete "${goal.name}"?`, [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => deleteGoal(goal.id) },
              ]);
            }}
          />
        ))}

        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <MaterialCommunityIcons name="lightbulb-on" size={18} color={Colors.warning} />
            <Text style={styles.tipsTitle}>Goal Planning Tips</Text>
          </View>
          {[
            "Follow the 50-30-20 rule: 50% needs, 30% wants, 20% savings",
            "Automate transfers to goal funds each pay day",
            "Review and adjust goals every quarter",
          ].map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <View style={styles.tipDot} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={showCreate} transparent animationType="slide" onRequestClose={() => setShowCreate(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowCreate(false)}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Create Goal</Text>

            <Text style={styles.inputLabel}>Goal Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
              <View style={styles.typeRow}>
                {GOAL_TYPES.map(gt => (
                  <Pressable
                    key={gt.type}
                    onPress={() => setFormType(gt.type)}
                    style={[styles.typeBtn, formType === gt.type && { borderColor: gt.color, backgroundColor: gt.color + "15" }]}
                  >
                    <Ionicons name={gt.icon as any} size={18} color={formType === gt.type ? gt.color : Colors.textMuted} />
                    <Text style={[styles.typeBtnText, formType === gt.type && { color: gt.color }]}>{gt.label}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.inputLabel}>Goal Name (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder={GOAL_TYPES.find(g => g.type === formType)?.label || "Goal"}
              placeholderTextColor={Colors.textMuted}
              value={formName}
              onChangeText={setFormName}
            />

            <Text style={styles.inputLabel}>Target Amount (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 100000"
              placeholderTextColor={Colors.textMuted}
              value={formTarget}
              onChangeText={setFormTarget}
              keyboardType="numeric"
            />

            <Text style={styles.inputLabel}>Monthly Contribution (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 5000"
              placeholderTextColor={Colors.textMuted}
              value={formMonthly}
              onChangeText={setFormMonthly}
              keyboardType="numeric"
            />

            {formTarget && formMonthly && !isNaN(parseFloat(formTarget)) && !isNaN(parseFloat(formMonthly)) && parseFloat(formMonthly) > 0 && (
              <View style={styles.estimate}>
                <Ionicons name="time-outline" size={16} color={Colors.accent} />
                <Text style={styles.estimateText}>
                  Estimated: {Math.ceil(parseFloat(formTarget) / parseFloat(formMonthly))} months to reach goal
                </Text>
              </View>
            )}

            <Pressable onPress={handleCreate} style={styles.createBtn}>
              <Text style={styles.createBtnText}>Create Goal</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={!!showAddMoney} transparent animationType="slide" onRequestClose={() => setShowAddMoney(null)}>
        <Pressable style={styles.overlay} onPress={() => setShowAddMoney(null)}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Add to Goal</Text>
            <TextInput
              style={styles.input}
              placeholder="Amount (₹)"
              placeholderTextColor={Colors.textMuted}
              value={addAmount}
              onChangeText={setAddAmount}
              keyboardType="numeric"
              autoFocus
            />
            <View style={styles.presets}>
              {[500, 1000, 2000, 5000].map(amt => (
                <Pressable key={amt} onPress={() => setAddAmount(amt.toString())} style={[styles.presetBtn, addAmount === amt.toString() && styles.presetSelected]}>
                  <Text style={[styles.presetText, addAmount === amt.toString() && { color: Colors.accent }]}>₹{amt.toLocaleString("en-IN")}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => showAddMoney && handleAddMoney(showAddMoney)} style={styles.createBtn}>
              <Text style={styles.createBtnText}>Add Money</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A1628" },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  title: { fontSize: 28, fontFamily: "DMSans_700Bold", color: "#fff", letterSpacing: -0.5 },
  addBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.accent, alignItems: "center", justifyContent: "center" },
  summaryRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 16, padding: 14, gap: 0 },
  summaryItem: { flex: 1, alignItems: "center", gap: 4 },
  summaryDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  summaryLabel: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  summaryValue: { fontSize: 16, fontFamily: "DMSans_700Bold", color: "#FFFFFF" },
  goalCard: { borderRadius: 24, overflow: "hidden" },
  goalCardBg: { borderRadius: 24, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  goalCardContent: { padding: 20, gap: 14 },
  goalHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  goalIcon: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  goalInfo: { flex: 1 },
  goalName: { fontSize: 17, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  goalType: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.45)" },
  deleteBtn: { padding: 8 },
  goalAmounts: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  goalSaved: { fontSize: 24, fontFamily: "DMSans_700Bold", color: "#FFFFFF", letterSpacing: -0.5 },
  goalTarget: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.45)" },
  goalProgressPct: {},
  goalPctText: { fontSize: 28, fontFamily: "DMSans_700Bold" },
  progressBg: { height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 4 },
  goalFooter: { flexDirection: "row", justifyContent: "space-between" },
  goalMeta: { flexDirection: "row", alignItems: "center", gap: 5 },
  goalMetaText: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.45)" },
  addMoneyBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderRadius: 14, borderWidth: 1 },
  addMoneyText: { fontSize: 14, fontFamily: "DMSans_600SemiBold" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontFamily: "DMSans_600SemiBold", color: "rgba(255,255,255,0.5)" },
  emptyText: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.35)", textAlign: "center", paddingHorizontal: 20 },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.accent, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14, marginTop: 8 },
  emptyBtnText: { fontSize: 15, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  tipsCard: { backgroundColor: "#111E33", borderRadius: 24, padding: 20, gap: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  tipsHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  tipsTitle: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.warning, marginTop: 6 },
  tipText: { flex: 1, fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.6)", lineHeight: 20 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, gap: 12 },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: "center", marginBottom: 8 },
  sheetTitle: { fontSize: 22, fontFamily: "DMSans_700Bold", color: Colors.textPrimary, marginBottom: 4 },
  inputLabel: { fontSize: 13, fontFamily: "DMSans_500Medium", color: Colors.textSecondary, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 4 },
  input: { backgroundColor: Colors.background, borderRadius: 14, padding: 14, fontSize: 16, fontFamily: "DMSans_400Regular", color: Colors.textPrimary, borderWidth: 1, borderColor: Colors.border },
  typeRow: { flexDirection: "row", gap: 8, paddingRight: 4 },
  typeBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.background },
  typeBtnText: { fontSize: 14, fontFamily: "DMSans_500Medium", color: Colors.textMuted },
  estimate: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: Colors.accent + "15", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.accent + "30" },
  estimateText: { fontSize: 14, fontFamily: "DMSans_500Medium", color: Colors.accent },
  createBtn: { backgroundColor: Colors.accent, borderRadius: 14, padding: 16, alignItems: "center", marginTop: 4 },
  createBtnText: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  presets: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  presetBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  presetSelected: { borderColor: Colors.accent, backgroundColor: Colors.accent + "15" },
  presetText: { fontSize: 14, fontFamily: "DMSans_500Medium", color: Colors.textSecondary },
});
