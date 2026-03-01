import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import { Colors } from "@/constants/colors";

interface Segment {
  value: number;
  color: string;
  label: string;
}

interface DonutChartProps {
  segments: Segment[];
  size?: number;
  strokeWidth?: number;
  centerText?: string;
  centerSubtext?: string;
}

export function DonutChart({
  segments,
  size = 160,
  strokeWidth = 28,
  centerText,
  centerSubtext,
}: DonutChartProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let currentOffset = 0;

  const paths = segments.map((seg, i) => {
    const segPercent = total > 0 ? seg.value / total : 0;
    const dashLength = segPercent * circumference;
    const dashOffset = circumference - currentOffset * circumference / total;
    currentOffset += seg.value;

    return {
      ...seg,
      dashArray: `${dashLength} ${circumference - dashLength}`,
      dashOffset: dashOffset,
    };
  });

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {paths.map((path, i) => (
            <Circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={path.color}
              strokeWidth={strokeWidth}
              strokeDasharray={path.dashArray}
              strokeDashoffset={path.dashOffset}
              strokeLinecap="butt"
            />
          ))}
        </G>
      </Svg>
      {(centerText || centerSubtext) && (
        <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}>
          {centerText && <Text style={styles.centerText}>{centerText}</Text>}
          {centerSubtext && <Text style={styles.centerSubtext}>{centerSubtext}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  centerText: {
    fontSize: 20,
    fontFamily: "DMSans_700Bold",
    color: "#FFFFFF",
  },
  centerSubtext: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: "rgba(255,255,255,0.55)",
    marginTop: 2,
  },
});
