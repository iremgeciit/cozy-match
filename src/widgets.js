import React, { useEffect, useRef } from "react";
import { Text, View, Pressable, Animated } from "react-native";

export const ink = "#34234C";
export const violet = "#5526AC";

export function Label({ children, size = 16, color = ink }) {
  return (
    <Text
      style={{
        fontSize: size,
        fontWeight: size >= 18 ? "800" : "600",
        color,
        textAlign: "center",
      }}
    >
      {children}
    </Text>
  );
}

export function Panel({ children }) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 24,
        gap: 13,
      }}
    >
      {children}
    </View>
  );
}

export function Button({
  title,
  action,
  disabled = false,
  light = false,
}) {
  return (
    <Pressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={action}
      style={({ pressed }) => ({
        backgroundColor: disabled
          ? "#E1DBEB"
          : light
          ? "#EFE6FF"
          : violet,
        borderRadius: 16,
        padding: 12,
        minHeight: 48,
        justifyContent: "center",
        opacity: pressed ? 0.72 : 1,
      })}
    >
      <Label color={disabled ? "#665B74" : light ? violet : "white"}>
        {title}
      </Label>
    </Pressable>
  );
}

export function Pop({ value, children }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    scale.setValue(0.65);

    const motion = Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    });

    motion.start();

    return () => motion.stop();
  }, [value, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      {children}
    </Animated.View>
  );
}