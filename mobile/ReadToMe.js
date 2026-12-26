/**
 * "Read to me" and "Ask someone to read with you" on the phone (#109), as on the website
 * (ReadToMe.tsx, AskToRead.tsx). The server says which words have a recording and where to ask
 * (src/lib/mobile-read-aloud.ts); the player is behind readPlayer.cjs.
 */
import React, { useEffect, useSyncExternalStore } from "react";
import { AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle, Path } from "react-native-svg";
const { player } = require("./readPlayer.cjs");
const { READ } = require("./readWords.cjs");

/** The full address of a recording this phone can play now, or null: then there is no button. */
function usePlayable(path, audio) {
  const url = (path && audio?.(path)) || null;
  const good = () => !!url && player.ready() && !player.isBroken(url);
  return useSyncExternalStore(player.subscribe, good, good) ? url : null;
}

/** `path`: from the server, for exactly `text`. `audio`: makes it a full address (mobileApi.cjs). */
export default function ReadToMe({ text, path, audio, lang }) {
  const url = usePlayable(path, audio);
  const now = useSyncExternalStore(player.subscribe, player.now, player.now);
  // The words have changed or are gone, or the child leaves the app: the recording stops too.
  useEffect(() => {
    if (!url) return;
    const away = AppState.addEventListener("change", (state) => state !== "active" && player.stop(url));
    return () => {
      away.remove();
      player.stop(url);
    };
  }, [url]);
  if (!url) return null;
  const on = now?.url === url;
  const name = READ[lang ? 1 : 0][on ? "stop" : "read"];
  return (
    <Pressable
      testID="read-to-me"
      accessibilityRole="button"
      // Several lines on one screen can each have a button: a listening child hears which is which.
      accessibilityLabel={`${name}: ${text}`}
      onPress={() => (on ? player.stop(url) : player.start(url))}
      style={({ pressed }) => [s.button, pressed && { opacity: 0.7 }]}
    >
      <Ionicons allowFontScaling={false} name={on ? "stop" : "volume-high"} size={26} color={INDIGO} />
      <Text maxFontSizeMultiplier={1.6} style={s.label}>{name}</Text>
    </Pressable>
  );
}

/**
 * Under the instruction of a practice question: its button, or where the server says so the one short
 * line. Never both, and the line comes back when the recording cannot be played.
 */
export function ReadQuestion({ question, audio, lang, noHints }) {
  const playable = usePlayable(question.read, audio);
  if (playable) return <ReadToMe text={question.prompt} path={question.read} audio={audio} lang={lang} />;
  if (question.askToRead !== true || noHints !== false) return null;
  return (
    <View testID="ask-to-read" accessible accessibilityLabel={READ[lang ? 1 : 0].ask} style={s.ask}>
      <Svg width={48} height={40} viewBox="0 0 48 40">
        <Circle cx="16" cy="10" r="7" fill="#f3b27a" />
        <Path d="M4 32c0-9 5-13 12-13s12 4 12 13z" fill="#ff8a3d" />
        <Circle cx="34" cy="15" r="5.5" fill="#c98a5a" />
        <Path d="M25 32c0-7 4-10 9-10s9 3 9 10z" fill="#5aa9e6" />
        <Path
          d="M24 28c-4-3-9-3-13-2v11c4-1 9-1 13 2 4-3 9-3 13-2V26c-4-1-9-1-13 2z"
          fill="#fff" stroke="#105b56" strokeWidth="2" strokeLinejoin="round"
        />
        <Path d="M24 28v11" stroke="#105b56" strokeWidth="2" />
      </Svg>
      <Text style={s.askText}>{READ[lang ? 1 : 0].ask}</Text>
    </View>
  );
}

const INDIGO = "#2d2670";
const s = StyleSheet.create({
  button: {
    minHeight: 48, flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 8, paddingHorizontal: 16,
    borderRadius: 24, borderWidth: 2, borderColor: "#b9b3f0", backgroundColor: "white",
  },
  label: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 19, color: INDIGO },
  ask: {
    flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: "#e8f6f4",
  },
  askText: { flex: 1, fontFamily: "NunitoSans_700Bold", fontSize: 18, lineHeight: 24, color: "#105b56" },
});
