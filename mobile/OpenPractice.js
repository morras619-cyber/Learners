import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useState } from "react";
import { Text, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { premium } from "./PremiumUI";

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
    <View style={s.group}>
      <Text accessibilityRole="header" style={s.heading}>
        {t("Carry on", "Gaan voort")}
      </Text>
      {result.map((round) => (
        <Pressable
          key={round.sessionId}
          accessibilityRole="button"
          onPress={() => onOpen(round.sessionId)}
          style={({ pressed }) => [s.round, pressed && premium.pressed]}
        >
          <View style={s.roundCopy}>
            <Text style={s.title}>{round.topic.title}</Text>
            <Text style={s.progress}>{round.index}/{round.total}</Text>
          </View>
          <Ionicons name="play-circle-outline" size={25} color={WRAGGIES.teal} />
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  group: { ...premium.creamCard, marginTop: 6, gap: 9 },
  heading: { fontFamily: DISPLAY_BOLD, fontSize: 17, color: WRAGGIES.teal },
  round: { ...premium.creamCard, backgroundColor: WRAGGIES.softGold, flexDirection: "row", alignItems: "center", gap: 8, padding: 10 },
  roundCopy: { flex: 1, minWidth: 0, gap: 3 },
  title: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 14, color: WRAGGIES.ink },
  progress: { fontFamily: "NunitoSans_400Regular", fontSize: 13, color: WRAGGIES.ink },
});
