import React from "react";
import { View, Pressable, Text } from "react-native";
import Item from "./Item";
import { Label, Pop, violet } from "./widgets";
import { names } from "./engine";

export default function Board({ game, width, onTile, mark = -1 }) {
  const cols = game.stacks.length / 3;
  const cell = Math.floor(width / cols);
  const slot = Math.floor(width / 7);

  return (
    <>
      <View
        style={{
          alignSelf: "center",
          width: cols * cell,
          flexDirection: "row",
          flexWrap: "wrap",
        }}
      >
        {game.stacks.map((stack, i) => {
          const id = stack.at(-1);

          return (
            <View
              key={i}
              style={{ width: cell, height: cell, padding: 4 }}
            >
              {id !== undefined && (
                <Pressable
                  disabled={game.status !== "play"}
                  accessibilityRole="button"
                  accessibilityLabel={
                    names[id] +
                    ", konum " +
                    (i + 1) +
                    ", kalan " +
                    stack.length
                  }
                  onPress={() => onTile(i)}
                  style={({ pressed }) => ({
                    flex: 1,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  {stack.length > 1 && (
                    <View
                      style={{
                        position: "absolute",
                        left: 2,
                        right: 2,
                        bottom: -3,
                        top: 6,
                        borderRadius: 15,
                        backgroundColor: "#AA8EDC",
                      }}
                    />
                  )}

                  <View
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor:
                        i === mark ? "#FFF1B4" : "white",
                      borderRadius: 15,
                      borderWidth: 2,
                      borderColor:
                        i === mark ? "#A76000" : "#E6D8FC",
                    }}
                  >
                    <Pop value={stack.length}>
                      <Item
                        id={id}
                        size={Math.floor(cell * 0.72)}
                      />
                    </Pop>

                    {stack.length > 1 && (
                      <Text
                        style={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          fontSize: 11,
                          color: "white",
                          backgroundColor: violet,
                          paddingHorizontal: 5,
                          borderRadius: 7,
                        }}
                      >
                        {stack.length}
                      </Text>
                    )}
                  </View>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>

      <Label
        size={14}
        color={game.tray.length >= 6 ? "#A02C53" : violet}
      >
        Tepsi · {game.tray.length} / 7
      </Label>

      <View
        style={{
          alignSelf: "center",
          flexDirection: "row",
          backgroundColor: "#352354",
          borderRadius: 15,
        }}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <View
            key={i}
            style={{
              width: slot,
              height: slot + 5,
              padding: 2,
            }}
          >
            <View
              style={{
                flex: 1,
                borderRadius: 11,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#574273",
              }}
            >
              {game.tray[i] !== undefined && (
                <Pop value={game.tray[i]}>
                  <Item id={game.tray[i]} size={slot - 6} />
                </Pop>
              )}
            </View>
          </View>
        ))}
      </View>
    </>
  );
}