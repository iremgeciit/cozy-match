import React, { useRef, useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Alert,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";

import {
  SQLiteProvider,
  useSQLiteContext,
} from "expo-sqlite";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";

import { setup, load, save } from "./src/store";

import {
  start,
  take,
  undo,
  revive,
  hint,
  mix,
  magnet,
  daily,
  settle,
  stars,
} from "./src/engine";

import { reward } from "./src/reward";
import { Label, Button, Panel } from "./src/widgets";

import Home from "./src/Home";
import Play from "./src/Play";
import Scores from "./src/Scores";

function notify(title, message = "") {
  if (Platform.OS === "web") {
    window.alert(title + (message ? "\n" + message : ""));
  } else {
    Alert.alert(title, message);
  }
}

function confirmAction(title, message, action) {
  if (Platform.OS === "web") {
    if (window.confirm(title + "\n" + message)) {
      action();
    }
  } else {
    Alert.alert(title, message, [
      { text: "Vazgeç", style: "cancel" },
      { text: "Başla", onPress: action },
    ]);
  }
}

export default function App() {
  return (
    <SQLiteProvider
      databaseName="cozy.db"
      onInit={setup}
    >
      <Game />
    </SQLiteProvider>
  );
}

function Game() {
  const db = useSQLiteContext();

  const [p, setP] = useState(null);
  const [page, go] = useState("home");
  const [ending, setEnding] = useState(null);
  const [mark, setMark] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const lock = useRef(false);
  const saving = useRef(false);

  const [prefs, setPrefs] = useState({
    sound: true,
    vibrate: true,
  });

  const tap = useAudioPlayer(require("./assets/tap.wav"));
  const match = useAudioPlayer(require("./assets/match.wav"));
  const win = useAudioPlayer(require("./assets/win.wav"));

  const width = Math.min(
    420,
    useWindowDimensions().width - 32
  );

  const today = new Date().toDateString();
  const g = p?.active || ending;

  useEffect(() => {
    let active = true;

    load(db)
      .then(profile => {
        if (active) setP(profile);
      })
      .catch(e => {
        if (active) setError(e.message);
      });

    AsyncStorage.getItem("cozyOptions")
      .then(s => {
        if (s && active) {
          setPrefs(JSON.parse(s));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [db]);

  async function toggle(key) {
    const next = {
      ...prefs,
      [key]: !prefs[key],
    };

    try {
      await AsyncStorage.setItem(
        "cozyOptions",
        JSON.stringify(next)
      );

      setPrefs(next);
    } catch {
      notify("Ayarlar kaydedilemedi.");
    }
  }

  async function feedback(player) {
    if (prefs.vibrate && Platform.OS !== "web") {
      Haptics.selectionAsync().catch(() => {});
    }

    if (prefs.sound) {
      try {
        await player.seekTo(0);
        player.play();
      } catch {}
    }
  }

  async function commit(next, result = null) {
    if (saving.current) return false;

    saving.current = true;

    try {
      await save(db, next, result);
      setP(next);
      return true;
    } catch (e) {
      notify("Kayıt yapılamadı", e.message);
      return false;
    } finally {
      saving.current = false;
    }
  }

  function play(level) {
    if (level > p.open || saving.current) return;

    const begin = async () => {
      const next = {
        ...p,
        active: start(level),
        lives: p.lives || 3,
      };

      if (await commit(next)) {
        setEnding(null);
        setMark(-1);
        go("play");
      }
    };

    if (p.active) {
      confirmAction(
        "Yeni tur",
        "Yarım kalan oyun silinecek.",
        begin
      );
    } else if (!p.lives) {
      confirmAction(
        "Yeni seri",
        "Üç canla yeni bir seri başlat.",
        begin
      );
    } else {
      begin();
    }
  }

  async function apply(next, cost = 0) {
    if (next === g || saving.current) return;

    const base = {
      ...p,
      coins: p.coins - cost,
    };

    const won = next.status === "won";

    const result = won
      ? {
          level: next.level,
          score: next.score,
          stars: stars(next),
        }
      : null;

    if (!(await commit(settle(base, next), result))) {
      return;
    }

    setMark(-1);

    if (won) {
      setEnding(next);
    }

    feedback(
      won ? win : next.score > g.score ? match : tap
    );
  }

  async function power(i) {
    if (!g || g.status !== "play" || saving.current) {
      return;
    }

    const price = [0, 2, 3, 5][i];

    if (p.coins < price) {
      notify("Altın yetersiz.");
      return;
    }

    if (i === 1) {
      const index = hint(g);

      if (index === -1) {
        notify(
          "Güvenli hamle yok.",
          "Geri almayı veya mıknatısı dene."
        );
        return;
      }

      const success = await commit({
        ...p,
        coins: p.coins - price,
        active: {
          ...g,
          used: g.used + 1,
        },
      });

      if (success) {
        setMark(index);
      }

      return;
    }

    if (i === 0) await apply(undo(g));
    if (i === 2) await apply(mix(g), price);
    if (i === 3) await apply(magnet(g), price);
  }

  async function watch() {
    if (
      lock.current ||
      saving.current ||
      g.continued ||
      g.status !== "lost"
    ) {
      return;
    }

    lock.current = true;
    setBusy(true);

    try {
      if (await reward()) {
        await apply(revive(g));
      }
    } catch (e) {
      notify("Ödül alınamadı", e.message);
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }

  async function exit() {
    if (lock.current || saving.current) return;

    if (g?.status === "lost") {
      const success = await commit(
        {
          ...p,
          active: null,
          lives: Math.max(0, p.lives - 1),
        },
        {
          level: g.level,
          score: g.score,
          stars: 0,
        }
      );

      if (!success) return;
    }

    setEnding(null);
    setMark(-1);
    go("home");
  }

  if (!p) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F4EEFF",
          justifyContent: "center",
          alignItems: "center",
          padding: 24,
        }}
      >
        <Label size={28} color="#5526AC">
          Cozy Match
        </Label>

        <Label>
          {error
            ? "Veri tabanı hatası: " + error
            : "Oyun yükleniyor..."}
        </Label>
      </View>
    );
  }

  return (
    <ScrollView
      key={page}
      style={{
        flex: 1,
        backgroundColor: "#F4EEFF",
      }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        alignItems: "center",
        paddingTop: (StatusBar.currentHeight || 28) + 12,
        paddingBottom: 64,
      }}
    >
      <StatusBar barStyle="dark-content" />

      <View style={{ width, gap: 12 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            backgroundColor: "#372254",
            borderRadius: 18,
            padding: 14,
          }}
        >
          <Label color="#FFCBDB">
            ♥ {p.lives} can
          </Label>

          <Label color="#FFE29A">
            ● {p.coins} altın
          </Label>
        </View>

        {page === "home" && (
          <Home
            p={p}
            go={go}
            play={play}
            today={today}
            claim={() => commit(daily(p, today))}
          />
        )}

        {page === "play" && g && (
          <Play
            g={g}
            width={width}
            mark={mark}
            power={power}
            busy={busy}
            watch={watch}
            exit={exit}
            play={play}
            move={i => apply(take(g, i))}
          />
        )}

        {page === "scores" && (
          <Scores p={p} db={db} />
        )}

        {page === "settings" && (
          <Panel>
            <Label size={26} color="#5526AC">
              Nasıl Oynanır?
            </Label>

            <Label>
              Üstteki nesneye dokun.
              Köşedeki sayı kalan katman sayısını gösterir.
            </Label>

            <Label>
              Üç aynı nesneyi eşleştir.
              Yedi kutu eşleşme olmadan dolarsa
              turu kaybedersin.
            </Label>

            <Label>
              Özel güçler altın karşılığında kullanılır.
              Yardım kullanmadan bölümü tamamlayarak
              daha fazla yıldız kazanabilirsin.
            </Label>

            <Button
              light
              title={
                "🔊 Ses · " +
                (prefs.sound ? "Açık" : "Kapalı")
              }
              action={() => toggle("sound")}
            />

            <Button
              light
              title={
                "📳 Titreşim · " +
                (prefs.vibrate ? "Açık" : "Kapalı")
              }
              action={() => toggle("vibrate")}
            />
          </Panel>
        )}

        {["settings", "scores"].includes(page) && (
          <Button
            title="Menüye Dön"
            action={() => go("home")}
          />
        )}
      </View>
    </ScrollView>
  );
}