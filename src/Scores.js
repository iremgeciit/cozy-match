import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Panel, Label, violet } from "./widgets";
import { recent } from "./store";

export default function Scores({ p, db }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const rows = await recent(db);

        if (active) {
          setHistory(rows);
        }
      } catch (e) {
        if (active) {
          setError(e.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [db]);

  return (
    <>
      <Label size={30} color={violet}>
        🏆 Skorlar
      </Label>

      <Panel>
        <Label size={21}>Oyuncu İstatistikleri</Label>

        <Label>🪙 Altın: {p.coins}</Label>

        <Label>❤️ Can: {p.lives}</Label>

        <Label>Açılan bölüm: {p.open} / 6</Label>

        <Label color="#B47C12">
          Toplam yıldız:{" "}
          {Object.values(p.best).reduce(
            (sum, n) => sum + n,
            0
          )}
          {" / 18"}
        </Label>
      </Panel>

      <Panel>
        <Label size={21}>Sınıf Sıralaması</Label>

        <Label size={14}>
          Şu anda çevrimdışı oynuyorsun.
          Çevrimiçi sıralama etkin değil.
        </Label>
      </Panel>

      <Panel>
        <Label size={21}>Son 10 Tur</Label>

        {loading && (
          <Label>Skorlar yükleniyor...</Label>
        )}

        {!!error && (
          <Label color="#A02C53">{error}</Label>
        )}

        {!loading && !error && history.length === 0 && (
          <Label size={14}>
            İlk oyununu tamamladığında
            sonuçların burada görünecek.
          </Label>
        )}

        {history.map(row => (
          <View
            key={row.id}
            style={{
              backgroundColor: "#F4EEFF",
              borderRadius: 14,
              padding: 12,
              gap: 5,
            }}
          >
            <Label size={18}>
              Bölüm {row.level}
            </Label>

            <Label>{row.score} puan</Label>

            <Label color="#B47C12">
              {row.stars
                ? "★".repeat(row.stars)
                : "Kaybedildi"}
            </Label>
          </View>
        ))}
      </Panel>
    </>
  );
}