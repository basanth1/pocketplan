import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  Platform,
  ScrollView,
  Modal,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  SlideInUp,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

const { width, height } = Dimensions.get("window");
const QR_SIZE = width * 0.65;

type ScanStep = "camera" | "enter" | "confirm" | "success";

const FAKE_MERCHANTS = [
  { name: "Coffee House", upiId: "coffeehouse@pocket", category: "food" as const },
  { name: "Quick Mart", upiId: "quickmart@pocket", category: "shopping" as const },
  { name: "Metro Station", upiId: "metro@pocket", category: "transport" as const },
  { name: "City Pharmacy", upiId: "pharmacy@pocket", category: "health" as const },
  { name: "BookWorld", upiId: "bookworld@pocket", category: "shopping" as const },
];

function QRScanFrame() {
  const scanLine = useSharedValue(0);

  React.useEffect(() => {
    scanLine.value = withRepeat(
      withSequence(
        withTiming(QR_SIZE - 4, { duration: 1800 }),
        withTiming(0, { duration: 1800 }),
      ),
      -1,
      false,
    );
  }, []);

  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanLine.value }],
  }));

  return (
    <View style={[styles.qrFrame, { width: QR_SIZE, height: QR_SIZE }]}>
      {/* Corner brackets */}
      {[
        { top: 0, left: 0 },
        { top: 0, right: 0 },
        { bottom: 0, left: 0 },
        { bottom: 0, right: 0 },
      ].map((pos, i) => (
        <View
          key={i}
          style={[
            styles.corner,
            pos,
            i < 2 ? styles.cornerTop : styles.cornerBottom,
            i % 2 === 0 ? styles.cornerLeft : styles.cornerRight,
          ]}
        />
      ))}
      <Animated.View style={[styles.scanLine, lineStyle]} />
    </View>
  );
}

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const { addTransaction, balance } = useApp();
  const [step, setStep] = useState<ScanStep>("camera");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [merchant, setMerchant] = useState(FAKE_MERCHANTS[0]);
  const [utr, setUtr] = useState("");
  const [scanMode, setScanMode] = useState(true);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const handleFakeScan = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const randomMerchant = FAKE_MERCHANTS[Math.floor(Math.random() * FAKE_MERCHANTS.length)];
    setMerchant(randomMerchant);
    setStep("enter");
  };

  const handlePay = () => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { Alert.alert("Invalid Amount", "Please enter a valid amount."); return; }
    if (amt > balance) { Alert.alert("Insufficient Balance", "You don't have enough balance."); return; }
    setStep("confirm");
  };

  const handleConfirm = () => {
    const amt = parseFloat(amount);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const tx = addTransaction({
      type: "debit",
      amount: amt,
      merchant: merchant.name,
      category: merchant.category,
      upiId: merchant.upiId,
      note,
    });
    setUtr(tx.utrNumber);
    setStep("success");
  };

  return (
    <View style={styles.container}>
      {step === "camera" && (
        <View style={styles.cameraView}>
          <LinearGradient
            colors={["rgba(0,0,0,0.7)", "transparent"]}
            style={[styles.topOverlay, { height: topInset + 80 }]}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.8)"]}
            style={[styles.bottomOverlay, { height: bottomInset + 180 }]}
          />

          {/* Fake camera background */}
          <View style={styles.fakeCameraBackground}>
            <MaterialCommunityIcons name="camera-outline" size={60} color="rgba(255,255,255,0.15)" />
            <Text style={styles.cameraHint}>Camera preview would appear here</Text>
          </View>

          <View style={[styles.topBar, { top: topInset + 16 }]}>
            <Pressable onPress={() => router.back()} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#fff" />
            </Pressable>
            <Text style={styles.topBarTitle}>Scan & Pay</Text>
            <View style={styles.closeBtn} />
          </View>

          <View style={styles.scanArea}>
            <QRScanFrame />
            <Text style={styles.scanText}>Align QR code within the frame</Text>
          </View>

          <View style={[styles.bottomButtons, { paddingBottom: bottomInset + 20 }]}>
            <Pressable onPress={handleFakeScan} style={styles.scanSimulateBtn}>
              <MaterialCommunityIcons name="qrcode-scan" size={22} color="#fff" />
              <Text style={styles.scanSimulateText}>Simulate Scan</Text>
            </Pressable>
            <Pressable onPress={() => { setMerchant(FAKE_MERCHANTS[0]); setStep("enter"); }} style={styles.enterManualBtn}>
              <Text style={styles.enterManualText}>Enter UPI ID manually</Text>
            </Pressable>
          </View>
        </View>
      )}

      {step === "enter" && (
        <Animated.View entering={SlideInUp.duration(350)} style={styles.sheet}>
          <LinearGradient colors={["#111E33", "#0D1829"]} style={styles.sheetBg}>
            <View style={[styles.sheetHeader, { paddingTop: topInset + 16 }]}>
              <Pressable onPress={() => setStep("camera")} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={22} color="#fff" />
              </Pressable>
              <Text style={styles.sheetTitle}>Payment Details</Text>
              <View style={styles.backBtn} />
            </View>

            <ScrollView contentContainerStyle={{ padding: 24, gap: 20, paddingBottom: bottomInset + 40 }}>
              <View style={styles.merchantCard}>
                <View style={styles.merchantAvatar}>
                  <Text style={styles.merchantAvatarText}>{merchant.name.charAt(0)}</Text>
                </View>
                <View style={styles.merchantInfo}>
                  <Text style={styles.merchantName}>{merchant.name}</Text>
                  <Text style={styles.merchantUpi}>{merchant.upiId}</Text>
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={12} color={Colors.accent} />
                    <Text style={styles.verifiedText}>Verified Merchant</Text>
                  </View>
                </View>
              </View>

              <View>
                <Text style={styles.fieldLabel}>Amount (₹)</Text>
                <View style={styles.amountInput}>
                  <Text style={styles.currencySymbol}>₹</Text>
                  <TextInput
                    style={styles.amountText}
                    placeholder="0"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="numeric"
                    autoFocus
                  />
                </View>
                <View style={styles.quickAmounts}>
                  {[50, 100, 200, 500, 1000].map(a => (
                    <Pressable key={a} onPress={() => setAmount(a.toString())} style={[styles.quickAmt, amount === a.toString() && styles.quickAmtActive]}>
                      <Text style={[styles.quickAmtText, amount === a.toString() && styles.quickAmtTextActive]}>₹{a}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.fieldLabel}>Note (optional)</Text>
                <TextInput
                  style={styles.noteInput}
                  placeholder="What's this payment for?"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  value={note}
                  onChangeText={setNote}
                  multiline
                />
              </View>

              <View style={styles.balanceInfo}>
                <Ionicons name="wallet-outline" size={16} color="rgba(255,255,255,0.5)" />
                <Text style={styles.balanceInfoText}>
                  Available balance: ₹{balance.toLocaleString("en-IN")}
                </Text>
              </View>

              <Pressable
                onPress={handlePay}
                style={({ pressed }) => [styles.payBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.payBtnText}>Proceed to Pay</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </Pressable>
            </ScrollView>
          </LinearGradient>
        </Animated.View>
      )}

      {step === "confirm" && (
        <Animated.View entering={FadeIn.duration(300)} style={styles.sheet}>
          <LinearGradient colors={["#111E33", "#0D1829"]} style={styles.sheetBg}>
            <View style={[styles.sheetHeader, { paddingTop: topInset + 16 }]}>
              <Pressable onPress={() => setStep("enter")} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={22} color="#fff" />
              </Pressable>
              <Text style={styles.sheetTitle}>Confirm Payment</Text>
              <View style={styles.backBtn} />
            </View>

            <View style={{ padding: 32, gap: 24, alignItems: "center" }}>
              <View style={styles.confirmAmount}>
                <Text style={styles.confirmAmountText}>₹{parseFloat(amount).toLocaleString("en-IN")}</Text>
                <Text style={styles.confirmTo}>to {merchant.name}</Text>
              </View>

              <View style={styles.confirmDetails}>
                {[
                  { label: "To", value: merchant.name },
                  { label: "UPI ID", value: merchant.upiId },
                  { label: "Amount", value: `₹${parseFloat(amount).toLocaleString("en-IN")}` },
                  ...(note ? [{ label: "Note", value: note }] : []),
                ].map(({ label, value }) => (
                  <View key={label} style={styles.confirmRow}>
                    <Text style={styles.confirmLabel}>{label}</Text>
                    <Text style={styles.confirmValue}>{value}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.securityNote}>
                <Ionicons name="lock-closed" size={14} color={Colors.accent} />
                <Text style={styles.securityText}>Protected by PocketPlan UPI security</Text>
              </View>

              <Pressable
                onPress={handleConfirm}
                style={({ pressed }) => [styles.confirmBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.confirmBtnText}>Pay ₹{parseFloat(amount).toLocaleString("en-IN")}</Text>
              </Pressable>
              <Pressable onPress={() => setStep("enter")}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </Animated.View>
      )}

      {step === "success" && (
        <Animated.View entering={FadeInDown.duration(400)} style={styles.sheet}>
          <LinearGradient colors={["#0A1628", "#064E3B"]} style={styles.sheetBg}>
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 20 }}>
              <Animated.View entering={FadeIn.delay(200).duration(400)} style={styles.successIcon}>
                <Ionicons name="checkmark-circle" size={72} color={Colors.accent} />
              </Animated.View>
              <Text style={styles.successTitle}>Payment Successful!</Text>
              <Text style={styles.successAmount}>₹{parseFloat(amount).toLocaleString("en-IN")}</Text>
              <Text style={styles.successTo}>paid to {merchant.name}</Text>

              <View style={styles.utrCard}>
                <Text style={styles.utrLabel}>Transaction Reference</Text>
                <Text style={styles.utrValue}>{utr}</Text>
                <View style={styles.utrBadge}>
                  <Ionicons name="checkmark-circle" size={12} color={Colors.accent} />
                  <Text style={styles.utrBadgeText}>Completed</Text>
                </View>
              </View>

              <Pressable onPress={() => { setStep("camera"); setAmount(""); setNote(""); }} style={styles.payAnotherBtn}>
                <Text style={styles.payAnotherText}>Pay Another</Text>
              </Pressable>
              <Pressable onPress={() => router.back()} style={styles.doneBtn}>
                <Text style={styles.doneBtnText}>Done</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  cameraView: { flex: 1, backgroundColor: "#111" },
  fakeCameraBackground: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: "#1a1a1a" },
  cameraHint: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.2)" },
  topOverlay: { position: "absolute", top: 0, left: 0, right: 0, zIndex: 1 },
  bottomOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 1 },
  topBar: { position: "absolute", left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, zIndex: 2 },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  topBarTitle: { fontSize: 17, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  scanArea: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", gap: 20, zIndex: 1 },
  qrFrame: { position: "relative" },
  corner: { position: "absolute", width: 28, height: 28, borderColor: Colors.accent, borderWidth: 3 },
  cornerTop: { borderBottomWidth: 0 },
  cornerBottom: { borderTopWidth: 0 },
  cornerLeft: { borderRightWidth: 0, borderTopLeftRadius: 4, borderBottomLeftRadius: 4 },
  cornerRight: { borderLeftWidth: 0, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  scanLine: { position: "absolute", left: 2, right: 2, height: 2, backgroundColor: Colors.accent, shadowColor: Colors.accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 6 },
  scanText: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.7)", textAlign: "center" },
  bottomButtons: { position: "absolute", bottom: 0, left: 0, right: 0, alignItems: "center", gap: 12, paddingHorizontal: 32, zIndex: 2 },
  scanSimulateBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: Colors.accent, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 16, width: "100%" as any, justifyContent: "center" },
  scanSimulateText: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  enterManualBtn: { paddingVertical: 8 },
  enterManualText: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  sheet: { flex: 1 },
  sheetBg: { flex: 1 },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  sheetTitle: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  merchantCard: { flexDirection: "row", gap: 14, backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 20, padding: 16, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  merchantAvatar: { width: 52, height: 52, borderRadius: 16, backgroundColor: Colors.accent + "30", alignItems: "center", justifyContent: "center" },
  merchantAvatarText: { fontSize: 22, fontFamily: "DMSans_700Bold", color: Colors.accent },
  merchantInfo: { flex: 1, gap: 4 },
  merchantName: { fontSize: 18, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  merchantUpi: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  verifiedBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  verifiedText: { fontSize: 11, fontFamily: "DMSans_500Medium", color: Colors.accent },
  fieldLabel: { fontSize: 12, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  amountInput: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", gap: 8 },
  currencySymbol: { fontSize: 28, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  amountText: { flex: 1, fontSize: 36, fontFamily: "DMSans_700Bold", color: "#fff", letterSpacing: -1 },
  quickAmounts: { flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" },
  quickAmt: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.07)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  quickAmtActive: { backgroundColor: Colors.accent + "25", borderColor: Colors.accent },
  quickAmtText: { fontSize: 13, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.6)" },
  quickAmtTextActive: { color: Colors.accent },
  noteInput: { backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 14, padding: 14, fontSize: 15, fontFamily: "DMSans_400Regular", color: "#fff", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", minHeight: 52 },
  balanceInfo: { flexDirection: "row", alignItems: "center", gap: 6 },
  balanceInfoText: { fontSize: 13, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  payBtn: { backgroundColor: Colors.accent, borderRadius: 16, paddingVertical: 16, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  payBtnText: { fontSize: 17, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  confirmAmount: { alignItems: "center", gap: 8 },
  confirmAmountText: { fontSize: 48, fontFamily: "DMSans_700Bold", color: "#fff", letterSpacing: -2 },
  confirmTo: { fontSize: 16, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.55)" },
  confirmDetails: { width: "100%", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 20, overflow: "hidden" },
  confirmRow: { flexDirection: "row", justifyContent: "space-between", padding: 14, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.06)" },
  confirmLabel: { fontSize: 14, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)" },
  confirmValue: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  securityNote: { flexDirection: "row", alignItems: "center", gap: 6 },
  securityText: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.4)" },
  confirmBtn: { width: "100%", backgroundColor: Colors.accent, borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  confirmBtnText: { fontSize: 17, fontFamily: "DMSans_600SemiBold", color: "#fff" },
  cancelText: { fontSize: 14, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.4)" },
  successIcon: { marginBottom: 8 },
  successTitle: { fontSize: 26, fontFamily: "DMSans_700Bold", color: "#fff" },
  successAmount: { fontSize: 44, fontFamily: "DMSans_700Bold", color: Colors.accent, letterSpacing: -1 },
  successTo: { fontSize: 16, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.55)" },
  utrCard: { width: "100%", backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 20, padding: 20, gap: 8, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  utrLabel: { fontSize: 12, fontFamily: "DMSans_400Regular", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 0.5 },
  utrValue: { fontSize: 16, fontFamily: "DMSans_700Bold", color: "#fff", letterSpacing: 1 },
  utrBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: Colors.accent + "20", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  utrBadgeText: { fontSize: 12, fontFamily: "DMSans_600SemiBold", color: Colors.accent },
  payAnotherBtn: { width: "100%", borderWidth: 1, borderColor: Colors.accent, borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  payAnotherText: { fontSize: 16, fontFamily: "DMSans_600SemiBold", color: Colors.accent },
  doneBtn: { paddingVertical: 8 },
  doneBtnText: { fontSize: 15, fontFamily: "DMSans_500Medium", color: "rgba(255,255,255,0.4)" },
});
