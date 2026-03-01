import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  withSpring,
  FadeIn,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import * as Haptics from "expo-haptics";

const { width, height } = Dimensions.get("window");

const slides = [
  {
    id: "1",
    title: "Smart Spending\nInsights",
    subtitle: "Understand where every rupee goes with AI-powered analytics and real-time spend tracking.",
    gradient: ["#0A1628", "#1E3A5F"] as [string, string],
    accentColor: "#00D4AA",
    icon: "chart-donut-variant" as const,
    IconComponent: MaterialCommunityIcons,
    decorShapes: ["#00D4AA20", "#3B82F615"],
  },
  {
    id: "2",
    title: "Instant UPI\nPayments",
    subtitle: "Send and receive money instantly with your PocketPlan UPI ID. Scan. Pay. Done.",
    gradient: ["#0F2040", "#0A1628"] as [string, string],
    accentColor: "#3B82F6",
    icon: "qr-code" as const,
    IconComponent: Ionicons,
    decorShapes: ["#3B82F620", "#00D4AA15"],
  },
  {
    id: "3",
    title: "AI Investment\nPlans",
    subtitle: "Get personalized investment recommendations to grow your wealth with expert-grade AI strategies.",
    gradient: ["#0A1628", "#1A0D2E"] as [string, string],
    accentColor: "#8B5CF6",
    icon: "trending-up" as const,
    IconComponent: Ionicons,
    decorShapes: ["#8B5CF620", "#F97316 15"],
  },
];

function SlideItem({ item, index, scrollX }: { item: typeof slides[0]; index: number; scrollX: Animated.SharedValue<number> }) {
  const insets = useSafeAreaInsets();

  const animStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0.4, 1, 0.4], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [40, 0, 40], Extrapolation.CLAMP);
    const scale = interpolate(scrollX.value, inputRange, [0.85, 1, 0.85], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY }, { scale }] };
  });

  const iconContainerStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const scale = interpolate(scrollX.value, inputRange, [0.7, 1, 0.7], Extrapolation.CLAMP);
    const rotate = interpolate(scrollX.value, inputRange, [-15, 0, 15], Extrapolation.CLAMP);
    return { transform: [{ scale }, { rotate: `${rotate}deg` }] };
  });

  const topInset = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.slide, { paddingTop: topInset + 40 }]}>
      <LinearGradient colors={item.gradient} style={StyleSheet.absoluteFill} />

      <View style={[styles.decorCircle1, { backgroundColor: item.decorShapes[0] }]} />
      <View style={[styles.decorCircle2, { backgroundColor: item.decorShapes[1] }]} />
      <View style={[styles.decorCircle3, { backgroundColor: item.accentColor + "10" }]} />

      <Animated.View style={[styles.iconWrapper, iconContainerStyle]}>
        <LinearGradient
          colors={[item.accentColor + "30", item.accentColor + "10"]}
          style={styles.iconBg}
        >
          <View style={[styles.iconInner, { borderColor: item.accentColor + "40" }]}>
            <item.IconComponent
              name={item.icon as any}
              size={56}
              color={item.accentColor}
            />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.textContainer, animStyle]}>
        <View style={[styles.accentLine, { backgroundColor: item.accentColor }]} />
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);
  const flatListRef = useRef<FlatList>(null);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      setCurrentIndex(currentIndex + 1);
    } else {
      handleGetStarted();
    }
  };

  const handleGetStarted = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await completeOnboarding();
    router.replace("/auth");
  };

  const isLast = currentIndex === slides.length - 1;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef as any}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
        renderItem={({ item, index }) => (
          <SlideItem item={item} index={index} scrollX={scrollX} />
        )}
      />

      <View style={[styles.footer, { paddingBottom: bottomPad + 24 }]}>
        <View style={styles.dots}>
          {slides.map((_, i) => {
            return <DotIndicator key={i} index={i} currentIndex={currentIndex} scrollX={scrollX} />;
          })}
        </View>

        <View style={styles.footerButtons}>
          {!isLast && (
            <Pressable onPress={handleGetStarted} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          )}

          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.nextBtn,
              { backgroundColor: slides[currentIndex].accentColor },
              pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
            ]}
          >
            <Text style={styles.nextText}>{isLast ? "Get Started" : "Continue"}</Text>
            <Ionicons
              name={isLast ? "arrow-forward" : "arrow-forward"}
              size={20}
              color="#fff"
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function DotIndicator({ index, currentIndex, scrollX }: { index: number; currentIndex: number; scrollX: Animated.SharedValue<number> }) {
  const animStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const w = interpolate(scrollX.value, inputRange, [8, 24, 8], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.4, 1, 0.4], Extrapolation.CLAMP);
    return { width: w, opacity };
  });

  return (
    <Animated.View
      style={[
        styles.dot,
        { backgroundColor: slides[currentIndex].accentColor },
        animStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A1628" },
  slide: {
    width,
    height: height,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  decorCircle1: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -60,
    right: -80,
  },
  decorCircle2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    bottom: 120,
    left: -60,
  },
  decorCircle3: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    top: "40%",
    right: -30,
  },
  iconWrapper: {
    marginBottom: 48,
  },
  iconBg: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  iconInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  textContainer: {
    alignItems: "center",
  },
  accentLine: {
    width: 40,
    height: 3,
    borderRadius: 2,
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    fontFamily: "DMSans_700Bold",
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 44,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "DMSans_400Regular",
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 32,
    paddingTop: 16,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 32,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footerButtons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  skipBtn: {
    padding: 12,
  },
  skipText: {
    fontSize: 16,
    fontFamily: "DMSans_500Medium",
    color: "rgba(255,255,255,0.5)",
  },
  nextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 16,
  },
  nextText: {
    fontSize: 16,
    fontFamily: "DMSans_600SemiBold",
    color: "#FFFFFF",
  },
});
