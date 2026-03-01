import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

type RiskProfile = "conservative" | "balanced" | "aggressive";

interface Plan {
  id: RiskProfile;
  name: string;
  tagline: string;
  expectedReturn: string;
  risk: string;
  gradient: [string, string];
  accentColor: string;
  allocations: {
    name: string;
    percentage: number;
    monthlyAmount: number;
    icon: string;
    color: string;
    description: string;
  }[];
}

function getPlan(profile: RiskProfile, income: number): Plan {
  const monthly = Math.round(income * 0.3);
  switch (profile) {
    case "conservative":
      return {
        id: "conservative",
        name: "Conservative",
        tagline: "Low risk, steady growth",
        expectedReturn: "7–9% p.a.",
        risk: "Low",
        gradient: ["#064E3B", "#065F46"],
        accentColor: "#10B981",
        allocations: [
          { name: "Emergency Fund", percentage: 40, monthlyAmount: Math.round(monthly * 0.4), icon: "shield-checkmark", color: Colors.accent, description: "3–6 months of expenses as buffer" },
          { name: "PPF / FD", percentage: 30, monthlyAmount: Math.round(monthly * 0.3), icon: "bank", color: Colors.blue, description: "Safe government-backed savings" },
          { name: "Gold ETF", percentage: 15, monthlyAmount: Math.round(monthly * 0.15), icon: "star", color: Colors.warning, description: "Hedge against inflation" },
          { name: "Term Insurance", percentage: 10, monthlyAmount: Math.round(monthly * 0.1), icon: "umbrella", color: Colors.purple, description: "Life cover for peace of mind" },
          { name: "Liquid Fund", percentage: 5, monthlyAmount: Math.round(monthly * 0.05), icon: "water", color: Colors.blue, description: "Quick-access short-term savings" },
        ],
      };
    case "aggressive":
      return {
        id: "aggressive",
        name: "Aggressive",
        tagline: "High growth, higher risk",
        expectedReturn: "14–18% p.a.",
        risk: "High",
        gradient: ["#7C2D12", "#9A3412"],
        accentColor: "#F97316",
        allocations: [
          { name: "Direct Equity", percentage: 40, monthlyAmount: Math.round(monthly * 0.4), icon: "trending-up", color: Colors.danger, description: "High-growth individual stocks" },
          { name: "Small Cap SIP", percentage: 25, monthlyAmount: Math.round(monthly * 0.25), icon: "rocket", color: Colors.orange, description: "High-potential small cap funds" },
          { name: "International ETF", percentage: 15, monthlyAmount: Math.round(monthly * 0.15), icon: "globe", color: Colors.blue, description: "Global market exposure" },
          { name: "Emergency Fund", percentage: 10, monthlyAmount: Math.round(monthly * 0.1), icon: "shield-checkmark", color: Colors.accent, description: "Minimal safety buffer" },
          { name: "Gold ETF", percentage: 10, monthlyAmount: Math.round(monthly * 0.1), icon: "star", color: Colors.warning, description: "Diversification hedge" },
        ],
      };
    default:
      return {
        id: "balanced",
        name: "Balanced",
        tagline: "Best of both worlds",
        expectedReturn: "11–13% p.a.",
        risk: "Moderate",
        gradient: ["#1E1B4B", "#312E81"],
        accentColor: "#8B5CF6",
        allocations: [
          { name: "Large Cap SIP", percentage: 30, monthlyAmount: Math.round(monthly * 0.3), icon: "trending-up", color: Colors.purple, description: "Stable large company mutual funds" },
          { name: "Emergency Fund", percentage: 20, monthlyAmount: Math.round(monthly * 0.2), icon: "shield-checkmark", color: Colors.accent, description: "3 months of expenses" },
          { name: "Mid Cap SIP", percentage: 20, monthlyAmount: Math.round(monthly * 0.2), icon: "bar-chart", color: Colors.blue, description: "Growth-oriented mid-cap funds" },
          { name: "Gold ETF", percentage: 15, monthlyAmount: Math.round(monthly * 0.15), icon: "star", color: Colors.warning, description: "Inflation hedge" },
          { name: "Term Insurance", percentage: 15, monthlyAmount: Math.round(monthly * 0.15), icon: "umbrella", color: Colors.success, description: "Adequate life coverage" },
        ],
      };
  }
}

function AllocationBar({ allocations }: { allocations: Plan["allocations"] }) {
  return (
    <View style={barStyles.container}>
      <View style={barStyles.bar}>
        {allocations.map((a, i) => (
          <View
            key={i}
            style={[barStyles.segment, { flex: a.percentage, backgroundColor: a.color }]}
          />
        ))}
      </View>
    </View>
  );
}

const barStyles = StyleSheet.create({
  container: { gap: 8 },
  bar: { height: 10, borderRadius: 5, flexDirection: "row", overflow: "hidden" },
  segment: {},
});

export default function InvestScreen() {
  const insets = useSafeAreaInsets();
  const { balance, transactions } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<RiskProfile>("balanced");
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const monthlyIncome = transactions
    .filter(t => t.type === "credit" && t.category === "income")
    .reduce((s, t) => s + t.amount, 0);

  const estimatedIncome = monthlyIncome > 0 ? monthlyIncome : 50000;
  const plan = getPlan(selectedPlan, estimatedIncome);
  const totalMonthly = plan.allocations.reduce((s, a) => s + a.monthlyAmount, 0);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <LinearGradient colors={["#0A1628", "#1E3A5F"]} style={[styles.header, { paddingTop: topInset + 16 }]}>
          <Text style={styles.title}>Invest</Text>
          <Text style={styles.subtitle}>AI-powered plans tailored to your risk appetite</Text>

          <View style={styles.riskSelector}>
            {(["conservative", "balanced", "aggressive"] as RiskProfile[]).map((p) => (
              <Pressable
                key={p}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedPlan(p); }}
                style={[styles.riskBtn, selectedPlan === p && styles.riskBtnActive]}
              >
                <Text style={[styles.riskBtnText, selectedPlan === p && styles.riskBtnTextActive]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <Animated.View key={selectedPlan} entering={FadeInDown.duration(350)} style={styles.planHeader}>
            <LinearGradient colors={plan.gradient} style={styles.planHeaderBg}>
              <View style={styles.planHeaderContent}>
                <View>
                  <Text style={styles.planName}>{plan.name} Plan</Text>
                  <Text style={styles.planTagline}>{plan.tagline}</Text>
                </View>
                <View style={styles.planMeta}>
                  <View style={styles.planMetaItem}>
                    <Text style={styles.planMetaLabel}>Expected Return</Text>
                    <Text style={[styles.planMetaValue, { color: plan.accentColor }]}>{plan.expectedReturn}</Text>
                  </View>
                  <View style={styles.planMetaDivider} />
                  <View style={styles.planMetaItem}>
                    <Text style={styles.planMetaLabel}>Risk Level</Text>
                    <Text style={[styles.planMetaValue, { color: plan.accentColor }]}>{plan.risk}</Text>
                  </View>
                </View>
                <View style={styles.monthlyInvest}>
                  <Text style={styles.monthlyLabel}>Recommended Monthly Investment</Text>
                  <Text style={styles.monthlyValue}>₹{totalMonthly.toLocaleString("en-IN")}</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Allocation Breakdown</Text>
            <AllocationBar allocations={plan.allocations} />
            <View style={styles.allocations}>
              {plan.allocations.map((a, i) => (
                <Animated.View key={a.name} entering={FadeInDown.delay(i * 60).duration(300)} style={styles.allocationRow}>
                  <View style={[styles.allocationIcon, { backgroundColor: a.color + "20" }]}>
                    <Ionicons name={a.icon as any} size={18} color={a.color} />
                  </View>
                  <View style={styles.allocationInfo}>
                    <View style={styles.allocationTop}>
                      <Text style={styles.allocationName}>{a.name}</Text>
                      <Text style={[styles.allocationAmount, { color: a.color }]}>₹{a.monthlyAmount.toLocaleString("en-IN")}/mo</Text>
                    </View>
                    <Text style={styles.allocationDesc}>{a.description}</Text>
                    <View style={styles.allocationBar}>
                      <View style={[styles.allocationBarFill, { width: `${a.percentage}%`, backgroundColor: a.color }]} />
                    </View>
                    <Text style={styles.allocationPct}>{a.percentage}% of investment</Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>10-Year Projection</Text>
            <View style={styles.projections}>
              {[1, 3, 5, 10].map((years) => {
                const returnRate = parseFloat(plan.expectedReturn.split("–")[0]) / 100;
                const projected = Math.round(totalMonthly * 12 * years * (1 + returnRate * years * 0.5));
                return (
                  <View key={years} style={styles.projectionCard}>
                    <Text style={styles.projectionYears}>{years}yr</Text>
                    <Text style={[styles.projectionValue, { color: plan.accentColor }]}>
                      ₹{projected >= 100000 ? `${(projected / 100000).toFixed(1)}L` : projected.toLocaleString("en-IN")}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={[styles.card, styles.tipsCard]}>
            <View style={styles.tipHeader}>
              <MaterialCommunityIcons name="lightbulb-on" size={20} color={Colors.warning} />
              <Text style={styles.cardTitle}>Smart Tips</Text>
            </View>
            {[
              "Start with an emergency fund before investing",
              "Automate SIP to avoid missed payments",
              "Increase investment by 10% each year",
              "Review portfolio every 6 months",
            ].map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <View style={styles.tipDot} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingBottom: 24, gap: 16 },
  title: { fontSize: 28, fontFamily: "DMSans_700Bold", color: "#fff", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.55)", marginTop: -8 },
  riskSelector: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 16, padding: 4, gap: 4 },
  riskBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  riskBtnActive: { backgroundColor: Colors.accent },
  riskBtnText: { fontSize: 13, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.5)" },
  riskBtnTextActive: { color: "#FFFFFF", fontFamily: "DMSans_600SemiBold" },
  body: { padding: 20, gap: 16 },
  planHeader: { borderRadius: 24, overflow: "hidden" },
  planHeaderBg: { borderRadius: 24 },
  planHeaderContent: { padding: 24, gap: 16 },
  planName: { fontSize: 24, fontFamily: "DMSans_700Bold", color: "#FFFFFF", letterSpacing: -0.5 },
  planTagline: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.6)" },
  planMeta: { flexDirection: "row", gap: 20, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 14, padding: 14 },
  planMetaItem: { flex: 1, gap: 4 },
  planMetaLabel: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.5 },
  planMetaValue: { fontSize: 18, fontFamily: "DMSans_700Bold" },
  planMetaDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  monthlyInvest: { backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 14, padding: 16, gap: 4 },
  monthlyLabel: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.55)" },
  monthlyValue: { fontSize: 28, fontFamily: "DMSans_700Bold", color: "#FFFFFF", letterSpacing: -0.5 },
  card: { backgroundColor: "#111E33", borderRadius: 24, padding: 20, gap: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  cardTitle: { fontSize: 17, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  allocations: { gap: 16 },
  allocationRow: { flexDirection: "row", gap: 12 },
  allocationIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  allocationInfo: { flex: 1, gap: 4 },
  allocationTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  allocationName: { fontSize: 15, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  allocationAmount: { fontSize: 14, fontFamily: "DMSans_700Bold" },
  allocationDesc: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.45)" },
  allocationBar: { height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
  allocationBarFill: { height: 4, borderRadius: 2 },
  allocationPct: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.35)" },
  projections: { flexDirection: "row", gap: 10 },
  projectionCard: { flex: 1, backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 14, padding: 12, alignItems: "center", gap: 6 },
  projectionYears: { fontSize: 12, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.5)" },
  projectionValue: { fontSize: 16, fontFamily: "DMSans_700Bold" },
  tipsCard: {},
  tipHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.warning, marginTop: 6 },
  tipText: { flex: 1, fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.7)", lineHeight: 20 },
});
