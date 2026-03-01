import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Rect, G, Line, Text as SvgText } from "react-native-svg";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp, Transaction } from "@/contexts/AppContext";
import { DonutChart } from "@/components/DonutChart";

const { width } = Dimensions.get("window");
const chartWidth = width - 80;

function BarChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const barW = Math.floor(chartWidth / data.length) - 8;
  const chartH = 120;

  return (
    <Svg width={chartWidth} height={chartH + 28}>
      {data.map((d, i) => {
        const barH = Math.max((d.value / maxVal) * chartH, 4);
        const x = i * (chartWidth / data.length) + 4;
        const y = chartH - barH;
        return (
          <G key={i}>
            <Rect x={x} y={y} width={barW} height={barH} rx={6} fill={d.color} opacity={0.85} />
            <SvgText x={x + barW / 2} y={chartH + 16} fontSize={10} fill="rgba(255,255,255,0.5)" textAnchor="middle" fontFamily="DMSans_400Regular">
              {d.label}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { transactions } = useApp();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const categorySpend = useMemo(() => {
    return transactions
      .filter(tx => tx.type === "debit")
      .reduce<Record<string, number>>((acc, tx) => {
        acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
        return acc;
      }, {});
  }, [transactions]);

  const totalSpend = Object.values(categorySpend).reduce((s, v) => s + v, 0);
  const totalIncome = transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const savings = totalIncome - totalSpend;
  const savingsRate = totalIncome > 0 ? Math.round((savings / totalIncome) * 100) : 0;

  const donutSegments = Object.entries(categorySpend)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, val]) => ({
      value: val,
      color: Colors.categories[cat as keyof typeof Colors.categories] || Colors.textMuted,
      label: cat,
    }));

  const monthlyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const monthTxs = transactions.filter(tx => {
        const txD = new Date(tx.date);
        return txD.getMonth() === d.getMonth() && txD.getFullYear() === d.getFullYear() && tx.type === "debit";
      });
      const val = monthTxs.reduce((s, t) => s + t.amount, 0);
      return {
        label: MONTHS[d.getMonth()],
        value: val,
        color: i === 5 ? Colors.accent : Colors.blue + "99",
      };
    });
  }, [transactions]);

  const recurringPatterns = useMemo(() => {
    const merchantCount: Record<string, Transaction[]> = {};
    transactions.forEach(tx => {
      if (!merchantCount[tx.merchant]) merchantCount[tx.merchant] = [];
      merchantCount[tx.merchant].push(tx);
    });
    return Object.entries(merchantCount)
      .filter(([, txs]) => txs.length >= 2)
      .map(([merchant, txs]) => ({
        merchant,
        count: txs.length,
        avgAmount: Math.round(txs.reduce((s, t) => s + t.amount, 0) / txs.length),
        category: txs[0].category,
      }));
  }, [transactions]);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={[styles.header, { paddingTop: topInset + 16 }]}>
          <Text style={styles.title}>Analytics</Text>

          <View style={styles.statsGrid}>
            {[
              { label: "Total Spent", value: `₹${totalSpend.toLocaleString("en-IN")}`, icon: "trending-down", color: Colors.danger },
              { label: "Total Income", value: `₹${totalIncome.toLocaleString("en-IN")}`, icon: "trending-up", color: Colors.accent },
              { label: "Savings", value: `₹${Math.abs(savings).toLocaleString("en-IN")}`, icon: "wallet", color: Colors.purple },
              { label: "Savings Rate", value: `${savingsRate}%`, icon: "pie-chart", color: Colors.blue },
            ].map((stat, i) => (
              <Animated.View key={i} entering={FadeInDown.delay(i * 60).duration(350)} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: stat.color + "20" }]}>
                  <Ionicons name={stat.icon as any} size={18} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </Animated.View>
            ))}
          </View>
        </View>

        <View style={styles.body}>
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.card}>
            <Text style={styles.cardTitle}>Spending by Category</Text>
            {donutSegments.length > 0 ? (
              <View style={styles.donutRow}>
                <DonutChart
                  segments={donutSegments}
                  size={180}
                  strokeWidth={30}
                  centerText={`₹${Math.round(totalSpend / 1000)}K`}
                  centerSubtext="total"
                />
                <View style={styles.categoryList}>
                  {donutSegments.map((seg, i) => {
                    const pct = totalSpend > 0 ? Math.round((seg.value / totalSpend) * 100) : 0;
                    return (
                      <View key={i} style={styles.categoryRow}>
                        <View style={[styles.catDot, { backgroundColor: seg.color }]} />
                        <Text style={styles.catName} numberOfLines={1}>{seg.label.charAt(0).toUpperCase() + seg.label.slice(1)}</Text>
                        <Text style={styles.catPct}>{pct}%</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="pie-chart-outline" size={36} color="rgba(255,255,255,0.3)" />
                <Text style={styles.emptyText}>No spending data</Text>
              </View>
            )}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.card}>
            <Text style={styles.cardTitle}>6-Month Spend Trend</Text>
            <View style={styles.barChartContainer}>
              <BarChart data={monthlyData} />
            </View>
            <View style={styles.chartLegend}>
              <View style={[styles.legendDot, { backgroundColor: Colors.accent }]} />
              <Text style={styles.legendText}>Current month highlighted</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Category Breakdown</Text>
            </View>
            {Object.entries(categorySpend).sort((a, b) => b[1] - a[1]).map(([cat, val], i) => {
              const pct = totalSpend > 0 ? (val / totalSpend) * 100 : 0;
              const color = Colors.categories[cat as keyof typeof Colors.categories] || Colors.textMuted;
              return (
                <View key={cat} style={styles.breakdownRow}>
                  <View style={[styles.breakdownIcon, { backgroundColor: color + "25" }]}>
                    <Ionicons
                      name={cat === "food" ? "restaurant" : cat === "transport" ? "car" : cat === "shopping" ? "bag" : cat === "entertainment" ? "film" : cat === "health" ? "medkit" : cat === "bills" ? "receipt" : "ellipsis-horizontal-circle"}
                      size={16}
                      color={color}
                    />
                  </View>
                  <View style={styles.breakdownInfo}>
                    <View style={styles.breakdownTop}>
                      <Text style={styles.breakdownCat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</Text>
                      <Text style={styles.breakdownVal}>₹{val.toLocaleString("en-IN")}</Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
                    </View>
                  </View>
                </View>
              );
            })}
            {Object.keys(categorySpend).length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No spending data yet</Text>
              </View>
            )}
          </Animated.View>

          {recurringPatterns.length > 0 && (
            <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.card}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons name="autorenew" size={18} color={Colors.warning} />
                <Text style={styles.cardTitle}>Recurring Payments</Text>
              </View>
              {recurringPatterns.map((p, i) => (
                <View key={i} style={styles.recurringRow}>
                  <View style={[styles.recurringIcon, { backgroundColor: Colors.warning + "20" }]}>
                    <Ionicons name="repeat" size={16} color={Colors.warning} />
                  </View>
                  <View style={styles.recurringInfo}>
                    <Text style={styles.recurringName}>{p.merchant}</Text>
                    <Text style={styles.recurringMeta}>{p.count} times • avg ₹{p.avgAmount.toLocaleString("en-IN")}</Text>
                  </View>
                  <View style={[styles.recurringBadge, { backgroundColor: Colors.warning + "20" }]}>
                    <Text style={[styles.recurringBadgeText, { color: Colors.warning }]}>Recurring</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingBottom: 24 },
  title: { fontSize: 28, fontFamily: "DMSans_700Bold", color: "#fff", marginBottom: 20, letterSpacing: -0.5 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statCard: { flex: 1, minWidth: "44%", backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 16, padding: 14, gap: 6, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  statIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 18, fontFamily: "DMSans_700Bold", color: "#FFFFFF" },
  statLabel: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  body: { padding: 20, gap: 16 },
  card: { backgroundColor: "#111E33", borderRadius: 24, padding: 20, gap: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 17, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  donutRow: { flexDirection: "row", alignItems: "center", gap: 20 },
  categoryList: { flex: 1, gap: 10 },
  categoryRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  catDot: { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  catName: { flex: 1, fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.75)" },
  catPct: { fontSize: 13, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  barChartContainer: { alignItems: "center" },
  chartLegend: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  breakdownRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  breakdownIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  breakdownInfo: { flex: 1, gap: 6 },
  breakdownTop: { flexDirection: "row", justifyContent: "space-between" },
  breakdownCat: { fontSize: 14, fontFamily: "DMSans_500Medium", color: "#FFFFFF" },
  breakdownVal: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  progressBg: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  recurringRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  recurringIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  recurringInfo: { flex: 1 },
  recurringName: { fontSize: 14, fontFamily: "DMSans_500Medium", color: "#FFFFFF" },
  recurringMeta: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  recurringBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  recurringBadgeText: { fontSize: 11, fontFamily: "DMSans_600SemiBold" },
  emptyState: { alignItems: "center", gap: 8, paddingVertical: 20 },
  emptyText: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.4)" },
});
