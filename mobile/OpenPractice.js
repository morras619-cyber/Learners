import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useState } from "react";
import { Image, Text, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { premium } from "./PremiumUI";
import { topicLook, useLook } from "./mintLook";
import { useSketch } from "./SketchParts";
import { track, fill, icons, isRealArtwork } from "./PracticePolishArt";
const { resumeArtKey, progressFraction } = require("./practiceResume.cjs");

function ResumeIcon({ round }) {
  const s = styles;
  const source = icons[resumeArtKey(round)];
  const [failed, setFailed] = useState(false);
  return <View style={s.iconBox}>
    {isRealArtwork(source) && !failed ? <Image source={source} accessible={false} resizeMode="contain"
      onError={() => setFailed(true)} style={s.subjectIcon} /> :
      <Ionicons name="book-outline" size={25} color={WRAGGIES.teal} />}
  </View>;
}
function ResumeProgress({ index, total }) {
  const sketch = useSketch();
  const s = useLook(styles, looks);
  const [width, setWidth] = useState(0);
  const [trackFailed, setTrackFailed] = useState(false);
  const [fillFailed, setFillFailed] = useState(false);
  const fraction = progressFraction(index, total);
  if (sketch)
    return <View accessible={false} style={s.track}>
      <View style={[s.fill, { width: `${fraction * 100}%` }]} />
    </View>;
  const innerWidth = Math.max(0, width - 4);
  const filled = innerWidth * fraction;
  return <View accessible={false} onLayout={e => setWidth(e.nativeEvent.layout.width)} style={s.track}>
    {width > 0 && isRealArtwork(track) && !trackFailed && <Image source={track} accessible={false}
      resizeMode="stretch" onError={() => setTrackFailed(true)} style={[s.trackArt, { width }]} />}
    {filled > 0 && <View style={[s.fill, { width: filled }]}>
      {isRealArtwork(fill) && !fillFailed && <Image source={fill} accessible={false} resizeMode="stretch"
        onError={() => setFillFailed(true)} style={{ width: filled, height: 10 }} />}
    </View>}
  </View>;
}

export default function OpenPractice({ api, token, lang, onOpen, onExpired }) {
  const s = useLook(styles, looks);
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
          onPress={() => onOpen(round.sessionId, round.topic.subject?.code)}
          style={({ pressed }) => [s.round, pressed && premium.pressed]}
        >
          <ResumeIcon round={round} />
          <View style={s.roundCopy}>
            <Text style={s.name}>{round.topic.title}</Text>
            <View style={s.progressRow}>
              <Text style={s.progress}>{round.index}/{round.total}</Text>
              <ResumeProgress index={round.index} total={round.total} />
            </View>
          </View>
          <Ionicons name="play-circle-outline" size={25} color={WRAGGIES.teal} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { ...premium.creamCard, marginTop: 6, gap: 9 },
  heading: { fontFamily: DISPLAY_BOLD, fontSize: 17, color: WRAGGIES.teal },
  round: { ...premium.creamCard, backgroundColor: WRAGGIES.softGold, flexDirection: "row", alignItems: "center", gap: 8, padding: 10 },
  roundCopy: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 14, color: WRAGGIES.ink },
  progress: { fontFamily: "NunitoSans_400Regular", fontSize: 13, color: WRAGGIES.ink },
  iconBox: { width: 54, height: 42, alignItems: "center", justifyContent: "center" },
  subjectIcon: { width: 54, height: 42 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  track: { flex: 1, minWidth: 20, height: 14, borderRadius: 7, backgroundColor: "#D8C4A6", overflow: "hidden", justifyContent: "center" },
  trackArt: { position: "absolute", top: 0, left: 0, height: 14 },
  fill: { position: "absolute", left: 2, top: 2, height: 10, borderRadius: 5, backgroundColor: "#65AF24", overflow: "hidden" },
});
const looks = topicLook(styles);
