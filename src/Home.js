import React from "react";
import { View, Image, Pressable } from "react-native";
import { Button, Panel, Label, violet } from "./widgets";
import { levels } from "./engine";

export default function Home({ p, go, play, claim, today }) {
  return (
    <>
      <Image
        source={require("../assets/icon.png")}
        style={{
          width: 120,
          height: 120,
          borderRadius: 32,
          alignSelf: "center",
        }}
      />

      <Label size={36} color={violet}>
        Cozy Match
      </Label>

      <Label color="#9275B3">
        Üçünü eşleştir, mutluluğu yakala!
      </Label>

      <Panel>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
          }}
        >
          <Label size={18}>🪙 {p.coins} Altın</Label>
          <Label size={18}>❤️ {p.lives} Can</Label>
        </View>
      </Panel>

      {p.active && (
        <Button
          title={"Devam et · Bölüm " + p.active.level}
          action={() => go("play")}
        />
      )}

      <Panel>
        <Label size={23} color={violet}>
          Bölüm Seç
        </Label>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {levels.map(([k, z], i) => {
            const locked = i + 1 > p.open;
            const earned = p.best[i + 1] || 0;

            return (
              <Pressable
                key={i}
                disabled={locked}
                accessibilityRole="button"
                onPress={() => play(i + 1)}
                style={{
                  width: "30%",
                  flexGrow: 1,
                  borderRadius: 18,
                  backgroundColor: locked
                    ? "#F3EFF8"
                    : "#D6F6E8",
                  padding: 12,
                  gap: 6,
                }}
              >
                <Label size={23}>
                  {locked ? "🔒" : "🌸"}
                </Label>

                <Label size={18}>
                  Bölüm {i + 1}
                </Label>

                <Label size={12}>
                  {locked ? "Kilitli" : k * z * 3 + " nesne"}
                </Label>

                <Label color="#B47C12">
                  {"★".repeat(earned) +
                    "☆".repeat(3 - earned)}
                </Label>
              </Pressable>
            );
          })}
        </View>
      </Panel>

      <Panel>
        <Label size={20}>🎁 Günlük Ödül</Label>

        <Label size={13}>
          15 altın kazan, canlarını 3'e tamamla!
        </Label>

        <Button
          title={
            p.lastDay === today
              ? "Ödül alındı ✓"
              : "Ödülü Al"
          }
          disabled={p.lastDay === today}
          action={claim}
        />
      </Panel>

      <Button
        title="🏆 Skorlar ve Sıralama"
        light
        action={() => go("scores")}
      />

      <Button
        title="⚙️ Nasıl Oynanır? · Ayarlar"
        light
        action={() => go("settings")}
      />
    </>
  );
}