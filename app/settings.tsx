import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Modal,
  Alert,
  Switch,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

type SettingSection = {
  title: string;
  items: SettingItem[];
};

type SettingItem = {
  icon: string;
  iconLib?: string;
  label: string;
  sublabel?: string;
  color?: string;
  type?: "nav" | "toggle" | "action" | "danger";
  value?: boolean;
  onPress?: () => void;
  onToggle?: (val: boolean) => void;
};

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { profile, logout, resetData, changePin, theme, setTheme } = useApp();
  const [showPinChange, setShowPinChange] = useState(false);
  const [newPin, setNewPin] = useState<string[]>([]);
  const [confirmPin, setConfirmPin] = useState<string[]>([]);
  const [pinStep, setPinStep] = useState<"new" | "confirm">("new");
  const [notifications, setNotifications] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const handlePinKeyPress = (digit: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (pinStep === "new") {
      if (newPin.length < 4) {
        const p = [...newPin, digit];
        setNewPin(p);
        if (p.length === 4) setTimeout(() => setPinStep("confirm"), 300);
      }
    } else {
      if (confirmPin.length < 4) {
        const p = [...confirmPin, digit];
        setConfirmPin(p);
        if (p.length === 4) {
          if (p.join("") !== newPin.join("")) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("Mismatch", "PINs don't match.", [
              { text: "OK", onPress: () => { setNewPin([]); setConfirmPin([]); setPinStep("new"); } }
            ]);
          } else {
            changePin(p.join(""));
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setShowPinChange(false);
            setNewPin([]); setConfirmPin([]); setPinStep("new");
            Alert.alert("Success", "UPI PIN changed successfully.");
          }
        }
      }
    }
  };

  const handlePinDelete = () => {
    if (pinStep === "new") setNewPin(p => p.slice(0, -1));
    else setConfirmPin(p => p.slice(0, -1));
  };

  const sections: SettingSection[] = [
    {
      title: "Account",
      items: [
        {
          icon: "lock-closed",
          label: "Change UPI PIN",
          sublabel: "Update your 4-digit payment PIN",
          color: Colors.accent,
          type: "nav",
          onPress: () => setShowPinChange(true),
        },
        {
          icon: "finger-print",
          label: "Biometric Login",
          sublabel: "Use fingerprint or Face ID",
          color: Colors.purple,
          type: "toggle",
          value: biometric,
          onToggle: (v) => { setBiometric(v); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
        },
        {
          icon: "eye-off",
          label: "Hide Balance",
          sublabel: "Mask balance on dashboard",
          color: Colors.blue,
          type: "toggle",
          value: hideBalance,
          onToggle: (v) => { setHideBalance(v); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          icon: "notifications",
          label: "Notifications",
          sublabel: "Payment alerts and reminders",
          color: Colors.warning,
          type: "toggle",
          value: notifications,
          onToggle: (v) => { setNotifications(v); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
        },
        {
          icon: "moon",
          label: "App Theme",
          sublabel: theme === "dark" ? "Dark mode" : theme === "light" ? "Light mode" : "System default",
          color: Colors.purple,
          type: "nav",
          onPress: () => {
            Alert.alert("App Theme", "Choose theme:", [
              { text: "System", onPress: () => setTheme("system") },
              { text: "Light", onPress: () => setTheme("light") },
              { text: "Dark", onPress: () => setTheme("dark") },
              { text: "Cancel", style: "cancel" },
            ]);
          },
        },
      ],
    },
    {
      title: "Privacy & Security",
      items: [
        {
          icon: "shield-checkmark",
          label: "Privacy Policy",
          sublabel: "How we handle your data",
          color: Colors.blue,
          type: "nav",
          onPress: () => Alert.alert("Privacy Policy", "PocketPlan Bank is a prototype app. No real data is collected or stored externally."),
        },
        {
          icon: "document-text",
          label: "Terms of Service",
          color: Colors.textSecondary,
          type: "nav",
          onPress: () => Alert.alert("Terms", "This is a prototype fintech app for demonstration purposes only."),
        },
      ],
    },
    {
      title: "Data",
      items: [
        {
          icon: "refresh",
          label: "Reset App Data",
          sublabel: "Restore to original demo data",
          color: Colors.warning,
          type: "action",
          onPress: () => {
            Alert.alert("Reset Data", "This will restore all demo data to its original state.", [
              { text: "Cancel", style: "cancel" },
              { text: "Reset", style: "destructive", onPress: () => { resetData(); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } },
            ]);
          },
        },
        {
          icon: "log-out",
          label: "Sign Out",
          sublabel: "Log out of your account",
          color: Colors.danger,
          type: "danger",
          onPress: () => {
            Alert.alert("Sign Out", "Are you sure you want to sign out?", [
              { text: "Cancel", style: "cancel" },
              { text: "Sign Out", style: "destructive", onPress: () => { logout(); router.replace("/auth"); } },
            ]);
          },
        },
      ],
    },
  ];

  const currentPin = pinStep === "new" ? newPin : confirmPin;

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#0A1628", "#1E3A5F"]} style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.backBtn} />
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomInset + 24 }}>
        <Animated.View entering={FadeInDown.delay(50).duration(350)} style={styles.profileCard}>
          <LinearGradient colors={["#111E33", "#0D1829"]} style={styles.profileCardBg}>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileAvatarText}>{profile?.avatar || "U"}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile?.name || "User"}</Text>
              <Text style={styles.profilePhone}>+91 {profile?.phone || "••••••••••"}</Text>
              <Text style={styles.profileUpi}>{profile?.upiId || "user@pocket"}</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {sections.map((section, si) => (
          <Animated.View key={section.title} entering={FadeInDown.delay(100 + si * 50).duration(350)} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, ii) => (
                <Pressable
                  key={item.label}
                  onPress={item.type !== "toggle" ? item.onPress : undefined}
                  style={({ pressed }) => [
                    styles.settingRow,
                    ii < section.items.length - 1 && styles.settingRowBorder,
                    pressed && item.type !== "toggle" && { opacity: 0.7, backgroundColor: "rgba(0,0,0,0.02)" },
                  ]}
                >
                  <View style={[styles.settingIcon, { backgroundColor: (item.color || Colors.textMuted) + "18" }]}>
                    <Ionicons name={item.icon as any} size={18} color={item.color || Colors.textMuted} />
                  </View>
                  <View style={styles.settingText}>
                    <Text style={[styles.settingLabel, item.type === "danger" && { color: Colors.danger }]}>
                      {item.label}
                    </Text>
                    {item.sublabel && <Text style={styles.settingSubLabel}>{item.sublabel}</Text>}
                  </View>
                  {item.type === "toggle" ? (
                    <Switch
                      value={item.value}
                      onValueChange={item.onToggle}
                      trackColor={{ false: Colors.border, true: Colors.accent + "80" }}
                      thumbColor={item.value ? Colors.accent : "#fff"}
                    />
                  ) : (
                    <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                  )}
                </Pressable>
              ))}
            </View>
          </Animated.View>
        ))}

        <Text style={styles.version}>PocketPlan Bank v1.0.0 • Demo Prototype</Text>
      </ScrollView>

      <Modal visible={showPinChange} transparent animationType="slide" onRequestClose={() => { setShowPinChange(false); setNewPin([]); setConfirmPin([]); setPinStep("new"); }}>
        <View style={styles.pinOverlay}>
          <LinearGradient colors={["#0A1628", "#1E3A5F"]} style={styles.pinSheet}>
            <View style={styles.pinSheetHeader}>
              <Pressable onPress={() => { setShowPinChange(false); setNewPin([]); setConfirmPin([]); setPinStep("new"); }}>
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
              <Text style={styles.pinSheetTitle}>Change UPI PIN</Text>
              <View style={{ width: 24 }} />
            </View>

            <Text style={styles.pinSheetSubtitle}>
              {pinStep === "new" ? "Enter new 4-digit PIN" : "Confirm your new PIN"}
            </Text>

            <View style={styles.pinDots}>
              {[0, 1, 2, 3].map(i => (
                <View key={i} style={[styles.pinDot, currentPin.length > i && styles.pinDotFilled]} />
              ))}
            </View>

            <View style={styles.numpad}>
              {[["1","2","3"],["4","5","6"],["7","8","9"],["","0","del"]].map((row, ri) => (
                <View key={ri} style={styles.numpadRow}>
                  {row.map((key, ki) => (
                    <Pressable
                      key={ki}
                      onPress={() => key === "del" ? handlePinDelete() : key !== "" && handlePinKeyPress(key)}
                      style={({ pressed }) => [
                        styles.numpadKey,
                        key === "" && styles.numpadKeyEmpty,
                        pressed && key !== "" && styles.numpadKeyPressed,
                      ]}
                    >
                      {key === "del" ? (
                        <Ionicons name="backspace-outline" size={24} color={Colors.accent} />
                      ) : (
                        <Text style={[styles.numpadKeyText, key === "" && { opacity: 0 }]}>{key}</Text>
                      )}
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  profileCard: { margin: 20, borderRadius: 24, overflow: "hidden" },
  profileCardBg: { flexDirection: "row", gap: 14, padding: 20, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" },
  profileAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.accent + "30", borderWidth: 2, borderColor: Colors.accent, alignItems: "center", justifyContent: "center" },
  profileAvatarText: { fontSize: 22, fontFamily: "DMSans_700Bold", color: Colors.accent },
  profileInfo: { flex: 1, gap: 2 },
  profileName: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF" },
  profilePhone: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  profileUpi: { fontSize: 13, fontFamily: "DMSans_500Medium", color: Colors.accent },
  section: { paddingHorizontal: 20, marginBottom: 8 },
  sectionTitle: { fontSize: 12, fontFamily: "DMSans_600SemiBold", color: Colors.textMuted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10, marginLeft: 4 },
  sectionCard: { backgroundColor: "#FFFFFF", borderRadius: 20, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  settingRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  settingIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  settingText: { flex: 1 },
  settingLabel: { fontSize: 15, fontFamily: "DMSans_500Medium", color: Colors.textPrimary },
  settingSubLabel: { fontSize: 12, fontFamily: "DMSans_400Regular", color: Colors.textMuted, marginTop: 1 },
  version: { textAlign: "center", fontSize: 12, fontFamily: "DMSans_400Regular", color: Colors.textMuted, paddingVertical: 16 },
  pinOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.7)" },
  pinSheet: { flex: 1, paddingTop: 60, padding: 32, gap: 32, alignItems: "center" },
  pinSheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%" },
  pinSheetTitle: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  pinSheetSubtitle: { fontSize: 16, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.6)", textAlign: "center" },
  pinDots: { flexDirection: "row", gap: 20 },
  pinDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: "rgba(255,255,255,0.3)" },
  pinDotFilled: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  numpad: { gap: 16, width: "100%", maxWidth: 280 },
  numpadRow: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  numpadKey: { flex: 1, aspectRatio: 1, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center", maxHeight: 70 },
  numpadKeyEmpty: { backgroundColor: "transparent", borderColor: "transparent" },
  numpadKeyPressed: { backgroundColor: Colors.accent + "30", borderColor: Colors.accent },
  numpadKeyText: { fontSize: 24, fontFamily: "DMSans_500Medium", color: "#FFFFFF" },
});
