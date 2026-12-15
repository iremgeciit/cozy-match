import React from "react";
import { Image, View } from "react-native";

export default function Item({ id, size = 60 }) {
  const col = id % 3;
  const row = Math.floor(id / 3);

  return (
    <View
      style={{
        width: size,
        height: size,
        overflow: "hidden",
      }}
    >
      <Image
        source={require("../assets/items.png")}
        fadeDuration={0}
        resizeMode="stretch"
        style={{
          position: "absolute",
          width: size * 3,
          height: size * 3,
          left: -col * size,
          top: -row * size,
        }}
      />
    </View>
  );
}