import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { Transaction } from "@/contexts/AppContext";

function getCategoryIcon(category: Transaction["category"]): { icon: string; lib: string; color: string } {
  switch (category) {
    case "food": return { icon: "restaurant", lib: "Ionicons", color: Colors.categories.food };
    case "transport": return { icon: "car", lib: "Ionicons", color: Colors.categories.transport };
    case "shopping": return { icon: "bag", lib: "Ionicons", color: Colors.categories.shopping };
    case "entertainment": return { icon: "film", lib: "Ionicons", color: Colors.categories.entertainment };
    case "health": return { icon: "medkit", lib: "Ionicons", color: Colors.categories.health };
    case "bills": return { icon: "receipt", lib: "Ionicons", color: Colors.categories.bills };
    case "income": return { icon: "arrow-down-circle", lib: "Ionicons", color: Colors.categories.income };
    default: return { icon: "ellipsis-horizontal-circle", lib: "Ionicons", color: Colors.categories.other };
  }
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

interface Props {
  transaction: Transaction;
  onPress?: (tx: Transaction) => void;
  dark?: boolean;
}

export function TransactionItem({ transaction, onPress, dark = true }: Props) {
  const catInfo = getCategoryIcon(transaction.category);
  const isCredit = transaction.type === "credit";
  const bgColor = dark ? "rgba(255,255,255,0.06)" : Colors.surface;
  const textColor = dark ? "#FFFFFF" : Colors.textPrimary;
  const subColor = dark ? "rgba(255,255,255,0.5)" : Colors.textSecondary;

  return (
    <Pressable
      onPress={() => onPress?.(transaction)}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: bgColor, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: catInfo.color + "20" }]}>
        <Ionicons name={catInfo.icon as any} size={20} color={catInfo.color} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.merchant, { color: textColor }]} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <Text style={[styles.time, { color: subColor }]}>
          {formatTime(transaction.date)}
          {transaction.upiId ? ` • ${transaction.upiId}` : ""}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isCredit ? Colors.accent : dark ? "#FFFFFF" : Colors.textPrimary },
        ]}
      >
        {isCredit ? "+" : "−"}₹{transaction.amount.toLocaleString("en-IN")}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    marginBottom: 8,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  merchant: {
    fontSize: 15,
    fontFamily: "DMSans_500Medium",
  },
  time: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
  },
  amount: {
    fontSize: 15,
    fontFamily: "DMSans_600SemiBold",
  },
});
