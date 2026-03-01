import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, FadeIn, SlideInRight } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

type AuthStep = "phone" | "otp" | "pin" | "confirm";

const FAKE_OTP = "123456";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useApp();
  const [step, setStep] = useState<AuthStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [pin, setPin] = useState<string[]>([]);
  const [confirmPin, setConfirmPin] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef<(TextInput | null)[]>([]);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const handlePhoneSubmit = () => {
    if (phone.length < 10) {
      Alert.alert("Invalid Phone", "Please enter a valid 10-digit phone number.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStep("otp");
  };

  const handleOTPChange = (val: string, idx: number) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[idx] = val.slice(-1);
    setOtp(newOtp);
    if (val && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
    if (newOtp.every(d => d !== "") && newOtp.join("") === FAKE_OTP) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => setStep("pin"), 400);
    }
  };

  const handleOTPKeyPress = (key: string, idx: number) => {
    if (key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handlePinPress = (digit: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === "pin") {
      if (pin.length < 4) {
        const newPin = [...pin, digit];
        setPin(newPin);
        if (newPin.length === 4) {
          setTimeout(() => setStep("confirm"), 300);
        }
      }
    } else if (step === "confirm") {
      if (confirmPin.length < 4) {
        const newConfirm = [...confirmPin, digit];
        setConfirmPin(newConfirm);
        if (newConfirm.length === 4) {
          if (newConfirm.join("") !== pin.join("")) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert("PIN Mismatch", "PINs don't match. Try again.", [
              { text: "OK", onPress: () => { setPin([]); setConfirmPin([]); setStep("pin"); } }
            ]);
          } else {
            setTimeout(() => handleComplete(newConfirm.join("")), 300);
          }
        }
      }
    }
  };

  const handlePinDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === "pin") {
      setPin(prev => prev.slice(0, -1));
    } else {
      setConfirmPin(prev => prev.slice(0, -1));
    }
  };

  const handleComplete = async (upiPin: string) => {
    setLoading(true);
    const displayName = name.trim() || "Arjun Sharma";
    const upiId = displayName.toLowerCase().replace(/\s+/g, ".").replace(/[^a-z.]/g, "") + "@pocket";
    await login({
      name: displayName,
      phone,
      upiId,
      upiPin,
      avatar: displayName.charAt(0).toUpperCase(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)");
  };

  const currentPin = step === "pin" ? pin : confirmPin;

  return (
    <LinearGradient colors={["#0A1628", "#0F2040"]} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingTop: topInset + 24, paddingBottom: bottomInset + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
            <View style={styles.logoRow}>
              <View style={styles.logoIcon}>
                <MaterialCommunityIcons name="shield-check" size={28} color={Colors.accent} />
              </View>
              <Text style={styles.appName}>PocketPlan</Text>
            </View>
            <Text style={styles.stepTitle}>
              {step === "phone" && "Welcome back"}
              {step === "otp" && "Verify number"}
              {step === "pin" && "Create UPI PIN"}
              {step === "confirm" && "Confirm PIN"}
            </Text>
            <Text style={styles.stepSubtitle}>
              {step === "phone" && "Enter your phone number to get started"}
              {step === "otp" && `OTP sent to +91 ${phone}\n(Hint: ${FAKE_OTP})`}
              {step === "pin" && "Set a 4-digit PIN for UPI payments"}
              {step === "confirm" && "Re-enter your PIN to confirm"}
            </Text>
          </Animated.View>

          {step === "phone" && (
            <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.formCard}>
              <Text style={styles.inputLabel}>Your Name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Full name (optional)"
                  placeholderTextColor={Colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
              <Text style={styles.inputLabel}>Mobile Number</Text>
              <View style={styles.phoneRow}>
                <View style={styles.countryCode}>
                  <Text style={styles.countryText}>+91</Text>
                </View>
                <TextInput
                  style={[styles.textInput, styles.phoneInput]}
                  placeholder="10-digit number"
                  placeholderTextColor={Colors.textMuted}
                  value={phone}
                  onChangeText={t => setPhone(t.replace(/\D/g, "").slice(0, 10))}
                  keyboardType="number-pad"
                  maxLength={10}
                />
              </View>
              <Pressable
                onPress={handlePhoneSubmit}
                style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.primaryBtnText}>Send OTP</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </Pressable>
            </Animated.View>
          )}

          {step === "otp" && (
            <Animated.View entering={SlideInRight.duration(350)} style={styles.formCard}>
              <View style={styles.otpRow}>
                {otp.map((digit, idx) => (
                  <TextInput
                    key={idx}
                    ref={(ref) => { otpRefs.current[idx] = ref; }}
                    style={[styles.otpInput, digit && styles.otpInputFilled]}
                    value={digit}
                    onChangeText={(val) => handleOTPChange(val, idx)}
                    onKeyPress={({ nativeEvent }) => handleOTPKeyPress(nativeEvent.key, idx)}
                    keyboardType="number-pad"
                    maxLength={1}
                    autoFocus={idx === 0}
                  />
                ))}
              </View>
              <Pressable
                onPress={() => setStep("phone")}
                style={styles.backLink}
              >
                <Ionicons name="arrow-back" size={16} color={Colors.accent} />
                <Text style={styles.backLinkText}>Change number</Text>
              </Pressable>
            </Animated.View>
          )}

          {(step === "pin" || step === "confirm") && (
            <Animated.View entering={SlideInRight.duration(350)} style={styles.pinContainer}>
              <View style={styles.pinDots}>
                {[0, 1, 2, 3].map(i => (
                  <View
                    key={i}
                    style={[
                      styles.pinDot,
                      currentPin.length > i && styles.pinDotFilled,
                    ]}
                  />
                ))}
              </View>

              <View style={styles.numpad}>
                {[["1","2","3"],["4","5","6"],["7","8","9"],["","0","del"]].map((row, ri) => (
                  <View key={ri} style={styles.numpadRow}>
                    {row.map((key, ki) => (
                      <Pressable
                        key={ki}
                        onPress={() => key === "del" ? handlePinDelete() : key !== "" && handlePinPress(key)}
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

              {step === "confirm" && (
                <Pressable onPress={() => { setPin([]); setConfirmPin([]); setStep("pin"); }} style={styles.backLink}>
                  <Ionicons name="arrow-back" size={16} color={Colors.accent} />
                  <Text style={styles.backLinkText}>Set new PIN</Text>
                </Pressable>
              )}
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    flexGrow: 1,
    gap: 32,
  },
  header: {
    gap: 12,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  logoIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accent + "20",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.accent + "40",
  },
  appName: {
    fontSize: 18,
    fontFamily: "DMSans_700Bold",
    color: "#fff",
    letterSpacing: 0.3,
  },
  stepTitle: {
    fontSize: 32,
    fontFamily: "DMSans_700Bold",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  stepSubtitle: {
    fontSize: 15,
    fontFamily: "DMSans_400Regular",
    color: "rgba(255,255,255,0.55)",
    lineHeight: 22,
  },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 24,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  inputLabel: {
    fontSize: 13,
    fontFamily: "DMSans_500Medium",
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  inputWrapper: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  textInput: {
    fontSize: 16,
    fontFamily: "DMSans_400Regular",
    color: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  phoneRow: {
    flexDirection: "row",
    gap: 12,
  },
  countryCode: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  countryText: {
    fontSize: 16,
    fontFamily: "DMSans_500Medium",
    color: "#FFFFFF",
  },
  phoneInput: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  primaryBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontFamily: "DMSans_600SemiBold",
    color: "#FFFFFF",
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  otpInput: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    textAlign: "center",
    fontSize: 20,
    fontFamily: "DMSans_600SemiBold",
    color: "#FFFFFF",
  },
  otpInputFilled: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent + "20",
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
    paddingTop: 4,
  },
  backLinkText: {
    fontSize: 14,
    fontFamily: "DMSans_500Medium",
    color: Colors.accent,
  },
  pinContainer: {
    alignItems: "center",
    gap: 40,
  },
  pinDots: {
    flexDirection: "row",
    gap: 20,
    marginTop: 16,
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    backgroundColor: "transparent",
  },
  pinDotFilled: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  numpad: {
    gap: 16,
    width: "100%",
    maxWidth: 280,
  },
  numpadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  numpadKey: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    maxHeight: 70,
  },
  numpadKeyEmpty: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  numpadKeyPressed: {
    backgroundColor: Colors.accent + "30",
    borderColor: Colors.accent,
  },
  numpadKeyText: {
    fontSize: 24,
    fontFamily: "DMSans_500Medium",
    color: "#FFFFFF",
  },
});
