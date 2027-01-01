// Static Pages host: play against the pinned Rust shogigod engine
// through the USI-neutral shogigod-gui React Native codebase.
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { App, type AiOptions, type Color } from "shogigod-gui/src/index";
import { engineFactory, MOVETIME_OPTIONS, type MovetimeMs } from "./config";

const COLUMN_WIDTH = "min(92vw, 540px)" as unknown as number;

export default function HostApp(): React.JSX.Element {
  const [humanColor, setHumanColor] = useState<Color>("sente");
  const [movetimeMs, setMovetimeMs] = useState<MovetimeMs>(1000);
  const [round, setRound] = useState(0);
  const ai = useMemo<AiOptions>(
    () => ({ factory: engineFactory(document.baseURI), humanColor, movetimeMs }),
    [humanColor, movetimeMs],
  );

  // Remount the board on a new game or setting change so no in-flight
  // engine search can leak into the restarted session.
  const newGame = (): void => setRound((value) => value + 1);
  const chooseColor = (color: Color): void => {
    setHumanColor(color);
    newGame();
  };
  const chooseTime = (ms: MovetimeMs): void => {
    setMovetimeMs(ms);
    newGame();
  };

  return (
    <View style={styles.root}>
      <Text style={styles.title}>shogigod</Text>
      <Text style={styles.subtitle}>Play against the Rust USI engine</Text>
      <View style={styles.row}>
        <Text style={styles.label}>You</Text>
        {(["sente", "gote"] as const).map((color) => (
          <Pressable
            key={color}
            accessibilityLabel={`Play as ${color}`}
            accessibilityState={{ selected: humanColor === color }}
            onPress={() => chooseColor(color)}
            style={[styles.button, humanColor === color ? styles.active : null]}
          >
            <Text style={styles.buttonText}>{color === "sente" ? "先手 Sente" : "後手 Gote"}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Engine</Text>
        {MOVETIME_OPTIONS.map((ms) => (
          <Pressable
            key={ms}
            accessibilityLabel={`Engine ${ms} ms`}
            accessibilityState={{ selected: movetimeMs === ms }}
            onPress={() => chooseTime(ms)}
            style={[styles.button, movetimeMs === ms ? styles.active : null]}
          >
            <Text style={styles.buttonText}>{ms / 1000}s</Text>
          </Pressable>
        ))}
        <Pressable accessibilityLabel="New game" onPress={newGame} style={styles.button}>
          <Text style={styles.buttonText}>New game</Text>
        </Pressable>
      </View>
      <App key={`${humanColor}-${movetimeMs}-${round}`} ai={ai} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", paddingVertical: 12, gap: 6, backgroundColor: "#faf6ee" },
  title: { width: COLUMN_WIDTH, textAlign: "center", fontSize: 28, fontWeight: "bold" },
  subtitle: { width: COLUMN_WIDTH, textAlign: "center", fontSize: 14, color: "#555" },
  row: {
    width: COLUMN_WIDTH,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  label: { fontSize: 14, fontWeight: "bold", minWidth: 56 },
  button: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: "#333", borderRadius: 6 },
  active: { backgroundColor: "#8a6d3b" },
  buttonText: { color: "#fff", fontSize: 14 },
});
