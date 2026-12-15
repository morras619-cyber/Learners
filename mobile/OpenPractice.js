import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useState } from "react";
import { Pressable, Text, View } from "react-native";

export default function OpenPractice({ api, token, lang, onOpen, onExpired }) {
  const [result, setResult] = useState(null);
  const expired = useEffectEvent(() => onExpired());
  const t = (en, af) => (lang ? af : en);
  useEffect(() => {
    let live = true;
    api
      .openPractice(token)
      .then((data) => {
        if (live && data.version === 1 && Array.isArray(data.open)) setResult(data.open);
      })
      .catch((e) => {
        if (live && e.message === "unauthorized") expired();
      });
    return () => {
      live = false;
    };
  }, [api, token]);
  if (!result?.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: "NunitoSans_800ExtraBold", color: WRAGGIES.teal }}>
        {t("Carry on", "Gaan voort")}
      </Text>
      {result.map((round) => (
        <Pressable
          key={round.sessionId}
          accessibilityRole="button"
          onPress={() => onOpen(round.sessionId)}
          style={{ padding: 12, borderRadius: 12, backgroundColor: WRAGGIES.softGold }}
        >
          <Text style={{ fontFamily: "NunitoSans_700Bold", color: WRAGGIES.ink }}>
            {round.topic.title} · {round.index}/{round.total}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
