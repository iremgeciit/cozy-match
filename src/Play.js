import React from "react";
import { View } from "react-native";
import Board from "./Board";
import { Label, Panel, Button, Pop, violet } from "./widgets";
import { levels, stars } from "./engine";
import { offer } from "./reward";

export default function Play({
  g,
  width,
  mark,
  move,
  power,
  busy,
  watch,
  exit,
  play,
}) {
  const remaining = g.stacks.reduce(
    (total, stack) => total + stack.length,
    0
  );

  const powers = [
    ["↩️ Geri Al", 0],
    ["💡 İpucu", 2],
    ["🔀 Karıştır", 3],
    ["🧲 Mıknatıs", 5],
  ];

  return (
    <>
      <Panel>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Label size={18}>Bölüm {g.level}</Label>

          <Pop value={g.score}>
            <Label size={20} color={violet}>
              {g.score} puan
            </Label>
          </Pop>

          <Label size={13}>
            {remaining} kaldı
          </Label>
        </View>
      </Panel>

      {g.status === "won" ? (
        <Panel>
          <Label size={26}>🎉 Tebrikler!</Label>

          <Label size={18}>
            Bölümü tamamladın!
          </Label>

          <Pop value={g.score}>
            <Label size={42} color="#D9A321">
              {"★".repeat(stars(g))}
            </Label>
          </Pop>

          <Label size={20}>
            🪙 +{10 * stars(g)} altın
          </Label>

          {g.level < levels.length ? (
            <Button
              title="Sonraki Bölüm"
              action={() => play(g.level + 1)}
            />
          ) : (
            <Label>
              Bütün bölümleri tamamladın!
            </Label>
          )}
        </Panel>
      ) : (
        <>
          <Board
            game={g}
            width={width}
            mark={mark}
            onTile={move}
          />

          {g.status === "lost" ? (
            <Panel>
              <Label size={24}>Tepsi Doldu!</Label>

              <Label>
                Bir sonraki denemede tekrar başarabilirsin.
              </Label>

              {!g.continued && (
                <Button
                  title={busy ? "Bekleniyor..." : offer}
                  disabled={busy}
                  action={watch}
                />
              )}

              <Button
                title="Turu Bitir ve Menüye Dön"
                disabled={busy}
                light
                action={exit}
              />
            </Panel>
          ) : (
            <>
              <Label size={14}>
                {g.chain > 1
                  ? "🔥 Seri × " + g.chain
                  : g.tray.length === 6
                  ? "Son kutu! Üçlü eşleşme yap."
                  : "Üç aynı nesneyi eşleştir."}
              </Label>

              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {powers.map(([name, cost], i) => (
                  <View
                    key={name}
                    style={{
                      flexBasis: "47%",
                      flexGrow: 1,
                    }}
                  >
                    <Button
                      title={name + " · " + cost}
                      light
                      action={() => power(i)}
                      disabled={
                        (i === 0 && !g.past.length) ||
                        (i === 3 && !g.tray.length)
                      }
                    />
                  </View>
                ))}
              </View>
            </>
          )}
        </>
      )}

      {g.status !== "lost" && (
        <Button
          title={
            g.status === "won"
              ? "Menüye Dön"
              : "Kaydet ve Menüye Dön"
          }
          action={exit}
        />
      )}
    </>
  );
}