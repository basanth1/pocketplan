import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Share,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Svg, { Rect, G, Defs, Pattern } from "react-native-svg";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");
const QR_SIZE = Math.min(width - 80, 260);

function FakeQRCode({ size }: { size: number }) {
  const blockSize = 9;
  const blocks = Math.floor(size / blockSize);
  const seed = 42;

  const grid: boolean[][] = [];
  for (let r = 0; r < blocks; r++) {
    grid[r] = [];
    for (let c = 0; c < blocks; c++) {
      const finderSize = 7;
      if ((r < finderSize && c < finderSize) ||
        (r < finderSize && c >= blocks - finderSize) ||
        (r >= blocks - finderSize && c < finderSize)) {
        const fr = r % finderSize;
        const fc = c % (c >= blocks - finderSize ? blocks - (c - (c >= blocks - finderSize ? blocks - finderSize : 0)) : finderSize);
        const isEdge = fr === 0 || fr === finderSize - 1 || fc === 0 || fc === finderSize - 1;
        const isCenter = fr >= 2 && fr <= 4 && fc >= 2 && fc <= 4;
        grid[r][c] = isEdge || isCenter;
      } else {
        const n = (r * blocks + c + seed) % 3;
        grid[r][c] = n !== 0;
      }
    }
  }

  return (
    <Svg width={size} height={size}>
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <Rect
              key={`${r}-${c}`}
              x={c * blockSize + 2}
              y={r * blockSize + 2}
              width={blockSize - 1}
              height={blockSize - 1}
              rx={1}
              fill="#0A1628"
            />
          ) : null,
        ),
      )}
    </Svg>
  );
}

export default function ReceiveScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const [copied, setCopied] = useState(false);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const upiId = profile?.upiId || "user@pocket";

  const handleCopy = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `Send money to me on PocketPlan!\nUPI ID: ${upiId}`,
        title: "My PocketPlan UPI ID",
      });
    } catch (e) {}
  };

  return (
    <LinearGradient colors={["#0A1628", "#1E3A5F"]} style={{ flex: 1 }}>
      <View style={[styles.container, { paddingTop: topInset + 16, paddingBottom: bottomInset + 24 }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.title}>Receive Money</Text>
          <Pressable onPress={handleShare} style={styles.shareBtn}>
            <Ionicons name="share-outline" size={22} color="#fff" />
          </Pressable>
        </View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{profile?.avatar || "U"}</Text>
          </View>
          <Text style={styles.profileName}>{profile?.name || "User"}</Text>
          <Text style={styles.profilePhone}>+91 {profile?.phone || "••••••••••"}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.qrCard}>
          <View style={styles.qrContainer}>
            <FakeQRCode size={QR_SIZE} />

            <View style={styles.qrCorner} />
            <View style={[styles.qrCorner, styles.qrCornerTR]} />
            <View style={[styles.qrCorner, styles.qrCornerBL]} />
            <View style={[styles.qrCorner, styles.qrCornerBR]} />

            <View style={styles.qrBrandBadge}>
              <MaterialCommunityIcons name="shield-check" size={16} color={Colors.accent} />
              <Text style={styles.qrBrandText}>PocketPlan</Text>
            </View>
          </View>

          <View style={styles.qrFooter}>
            <Text style={styles.qrScanHint}>Scan with any UPI app</Text>
            <View style={styles.qrUpiApps}>
              {["G", "P", "B", "U"].map((app, i) => (
                <View key={i} style={styles.qrUpiApp}>
                  <Text style={styles.qrUpiAppText}>{app}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.upiCard}>
          <View style={styles.upiInfo}>
            <Text style={styles.upiLabel}>Your UPI ID</Text>
            <Text style={styles.upiId}>{upiId}</Text>
          </View>
          <Pressable
            onPress={handleCopy}
            style={({ pressed }) => [styles.copyBtn, pressed && { opacity: 0.8 }, copied && styles.copyBtnDone]}
          >
            <Ionicons name={copied ? "checkmark" : "copy-outline"} size={18} color={copied ? "#fff" : Colors.accent} />
            <Text style={[styles.copyText, copied && { color: "#fff" }]}>{copied ? "Copied!" : "Copy"}</Text>
          </Pressable>
        </Animated.View>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [styles.shareFullBtn, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="share-social-outline" size={20} color="#fff" />
          <Text style={styles.shareFullText}>Share Payment Link</Text>
        </Pressable>

        <Text style={styles.footer}>
          Powered by PocketPlan UPI • Protected by 256-bit encryption
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, gap: 20 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  shareBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  profileCard: { alignItems: "center", gap: 8 },
  avatarCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.accent + "30", borderWidth: 2, borderColor: Colors.accent, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 26, fontFamily: "DMSans_700Bold", color: Colors.accent },
  profileName: { fontSize: 20, fontFamily: "DMSans_700Bold", color: "#fff" },
  profilePhone: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  qrCard: { backgroundColor: "#FFFFFF", borderRadius: 28, padding: 24, alignItems: "center", gap: 16, shadowColor: Colors.accent, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  qrContainer: { position: "relative", alignItems: "center", justifyContent: "center" },
  qrCorner: { position: "absolute", top: -4, left: -4, width: 24, height: 24, borderTopWidth: 3, borderLeftWidth: 3, borderColor: Colors.accent, borderTopLeftRadius: 4 },
  qrCornerTR: { top: -4, left: undefined, right: -4, borderTopWidth: 3, borderRightWidth: 3, borderLeftWidth: 0, borderTopLeftRadius: 0, borderTopRightRadius: 4 },
  qrCornerBL: { top: undefined, bottom: -4, left: -4, borderTopWidth: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 0, borderBottomLeftRadius: 4 },
  qrCornerBR: { top: undefined, bottom: -4, left: undefined, right: -4, borderTopWidth: 0, borderBottomWidth: 3, borderLeftWidth: 0, borderRightWidth: 3, borderBottomRightRadius: 4 },
  qrBrandBadge: { position: "absolute", flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FFFFFF", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: Colors.accent + "40" },
  qrBrandText: { fontSize: 11, fontFamily: "DMSans_700Bold", color: Colors.primary },
  qrFooter: { alignItems: "center", gap: 8 },
  qrScanHint: { fontSize: 13, fontFamily: "DMSans_400Regular", color: Colors.textSecondary },
  qrUpiApps: { flexDirection: "row", gap: 8 },
  qrUpiApp: { width: 32, height: 32, borderRadius: 10, backgroundColor: Colors.background, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: Colors.border },
  qrUpiAppText: { fontSize: 13, fontFamily: "DMSans_700Bold", color: Colors.primary },
  upiCard: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  upiInfo: { flex: 1 },
  upiLabel: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.5 },
  upiId: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: "#FFFFFF", marginTop: 4 },
  copyBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: Colors.accent + "25", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: Colors.accent + "40" },
  copyBtnDone: { backgroundColor: Colors.accent },
  copyText: { fontSize: 13, fontFamily: "DMSans_600SemiBold", color: Colors.accent },
  shareFullBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: Colors.accent, borderRadius: 16, paddingVertical: 14 },
  shareFullText: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  footer: { fontSize: 11, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.3)", textAlign: "center" },
});
