/**
 * The full screen round a lesson: what it is about at the top, the way on at the bottom, and the
 * step in between. The way on never leaves the screen; only with very big text on a small phone it
 * stands under the step and scrolls with it, so that the words of the step keep their room.
 */
import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AccessibilityInfo, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import BuddyPortrait from "../BuddyPortrait";
import { useLearningMotion } from "../LearningMotion";
import { buddies } from "../mascotAssets";
import { DISPLAY_SEMIBOLD } from "../displayTypography";
import { INK_SOFT, PAPER, TEXT, useSketch } from "../SketchParts";
import { INK, Moving, TEAL, Words } from "./kit";
const { MINT } = require("../softMint.cjs");
const { spoken } = require("./lessonState.cjs");

/** Big words on buttons and in the header grow with the phone's text size, but never push the lesson away. */
const GROW = 1.5;

/** The words at the top grow up to this, so the picture and the answers stay near. */
const GROW_SAY = 1.6;
/**
 * A quick second tap must not land on the button that has just come in the same place ("Next",
 * then "Show me" or "I'm ready!"). So for a moment after a change the buttons do nothing.
 */
const REST_MS = 350;
const Changed = createContext(null);

/** Very big text and a small screen: buttons that stay in sight would leave no room for the words. */
export function useTight() {
  const { height, fontScale } = useWindowDimensions();
  return fontScale >= 1.3 && height / Math.min(fontScale, GROW) < 520;
}

/** `onPress`, but not in the moment after the buttons have changed. */
export function useRest(onPress) {
  const changed = useContext(Changed);
  return (...args) => {
    if (performance.now() - (changed?.current ?? -REST_MS) >= REST_MS) onPress(...args);
  };
}

export function LessonButton({ label, icon, onPress, main = false, disabled = false, narrow = false }) {
  const s = useStyles();
  const press = useRest(onPress);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => press()}
      style={({ pressed }) => [
        s.button, main ? s.main : s.quiet, narrow ? s.narrow : s.wide, disabled && { opacity: 0.45 }, pressed && { opacity: 0.75 },
      ]}
    >
      {narrow ? (
        <Ionicons name={icon} size={28} color={TEAL} />
      ) : (
        <>
          <Text maxFontSizeMultiplier={GROW} style={[s.buttonText, main && { color: "white" }]}>{label}</Text>
          {icon && <Ionicons name={icon} size={22} color={main ? "white" : TEAL} />}
        </>
      )}
    </Pressable>
  );
}

/** How far the child is: a bar for each step; the words are for a child who listens. */
export function Steps({ i, n, part, count }) {
  const s = useStyles();
  return (
    <View style={s.steps} accessible accessibilityLabel={[part, count].filter(Boolean).join(". ")}>
      {!!part && <Text maxFontSizeMultiplier={GROW} style={s.part}>{part}</Text>}
      <View style={s.bars}>
        {Array.from({ length: n }, (_, k) => (
          <View key={k} style={[s.bar, k <= i && { backgroundColor: TEAL }]} />
        ))}
      </View>
    </View>
  );
}

/**
 * What is said now, beside the animal that shows: `buddy`, or the lion (none in Grade 7: `band` "older"). `turn` changes when there is
 * something new to hear: then a screen reader goes to it. `longest`: letters in the longest line of the
 * lesson, so the size of the words does not jump from step to step.
 */
export function Say({ text, longest = 0, band, lookAgain = false, turn, buddy, portrait = true, language }) {
  const s = useStyles();
  const words = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (words.current) AccessibilityInfo.sendAccessibilityEvent?.(words.current, "focus");
    }, 120);
    return () => clearTimeout(timer);
  }, [turn]);
  const { width, fontScale } = useWindowDimensions();
  const older = band === "older";
  const size = (Math.max(text.length, longest) > 75 ? 18 : band === "young" && longest <= 60 ? 23 : 20) + (width > 700 ? 5 : 0);
  // With very big words the lion makes room for them.
  const face = !older && portrait && fontScale < 1.6;
  return (
    <View style={s.sayRow}>
      {face && <BuddyPortrait buddy={buddy ?? buddies.lion} style={s.lion} />}
      <View
        ref={words}
        accessible
        accessibilityLabel={spoken(text)}
        accessibilityLanguage={language}
        accessibilityLiveRegion="polite"
        style={[older ? s.plainSay : s.bubble, lookAgain && (older ? { borderLeftColor: "#ffc83d" } : s.lookAgain)]}
      >
        <Words text={text} size={size} family="NunitoSans_700Bold" scale={GROW_SAY} />
      </View>
    </View>
  );
}

export default function LessonFrame({ band, heading, prompt, close, onClose, turn, place, lang, language, footer, children }) {
  const s = useStyles();
  const sketch = !!useSketch();
  const { width, height } = useWindowDimensions();
  const moving = useLearningMotion();
  const [seen, setSeen] = useState(0);
  const tight = useTight();
  const older = band === "older";
  const column = Math.min(width, 680);
  // Something new is said at the top: go there, for a child who had scrolled down (very big text).
  const middle = useRef(null);
  useEffect(() => {
    middle.current?.scrollTo?.({ y: 0, animated: false });
  }, [turn]);
  // `place`: which buttons are there now. `changed`: since when.
  const changed = useRef(null);
  useLayoutEffect(() => {
    changed.current = performance.now();
  }, [place]);
  // Is there more under the edge? Then an arrow says so (very big text on a small phone).
  const [full, setFull] = useState(0);
  const [down, setDown] = useState(0);
  const more = seen > 0 && full - seen - down > 24;
  const foot = (
    <View style={[s.footer, tight ? { marginHorizontal: -12 } : { width: column }]}>
      {footer}
      <Text maxFontSizeMultiplier={GROW} style={s.notice}>
        {lang
          ? "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"
          : "Prototype - content not yet teacher-reviewed"}
      </Text>
    </View>
  );
  // A long story in the header stays readable, and still leaves room for the picture.
  const size = !prompt ? 22 : prompt.length > 110 ? 16 : prompt.length > 60 ? 18 : 22;
  return (
    <Modal visible animationType="none" onRequestClose={onClose} supportedOrientations={["portrait", "landscape"]}>
      <StatusBar barStyle={sketch ? "dark-content" : "light-content"} />
      <SafeAreaProvider>
        <Changed.Provider value={changed}>
          <Moving.Provider value={moving}>
            <View style={s.page}>
              <SafeAreaView edges={["top", "left", "right"]} style={s.top}>
                <View style={[s.header, { width: column }]}>
                  <View accessible accessibilityRole="header" accessibilityLanguage={language} accessibilityLabel={spoken([heading, prompt].filter(Boolean).join(": "))} style={{ flex: 1 }}>
                    <Text maxFontSizeMultiplier={GROW} style={s.heading}>{heading}</Text>
                    {!!prompt && (
                      <Words text={prompt} size={size} color={s.prompt.color} scale={GROW} />
                    )}
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={close} onPress={onClose} style={s.close}>
                    <Ionicons name="close" size={26} color={s.prompt.color} />
                  </Pressable>
                </View>
              </SafeAreaView>
              <SafeAreaView edges={["bottom", "left", "right"]} style={[s.paper, older && !sketch && { backgroundColor: "#f6f5f1" }]}>
                <ScrollView
                  ref={middle}
                  style={{ flex: 1, width: column }}
                  contentContainerStyle={s.middle}
                  onLayout={(e) => setSeen(e.nativeEvent.layout.height)}
                  onContentSizeChange={(_, h) => setFull(h)}
                  onScroll={(e) => setDown(e.nativeEvent.contentOffset.y)}
                  scrollEventThrottle={64}
                  bounces={false}
                >
                  {children({ width: column - 24, height: seen || height - 170 })}
                  {tight && foot}
                </ScrollView>
                {more && (
                  // A screen reader goes there by itself, so it does not hear this button.
                  <View style={s.moreRow} pointerEvents="box-none">
                    <Pressable
                      accessible={false}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      onPress={() => middle.current?.scrollTo?.({ y: down + seen * 0.7, animated: moving })}
                      style={s.more}
                    >
                      <Ionicons allowFontScaling={false} name="chevron-down" size={28} color="white" />
                    </Pressable>
                  </View>
                )}
                {!tight && foot}
              </SafeAreaView>
            </View>
          </Moving.Provider>
        </Changed.Provider>
      </SafeAreaProvider>
    </Modal>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: TEAL },
  top: { alignItems: "center", backgroundColor: TEAL },
  header: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 14, paddingVertical: 6 },
  heading: { fontFamily: "NunitoSans_700Bold", fontSize: 15, lineHeight: 20, color: "#dcebe8" },
  prompt: { color: "white" },
  close: {
    width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)", borderWidth: 1, borderColor: "rgba(255,255,255,0.3)",
  },
  paper: { flex: 1, alignItems: "center", backgroundColor: "#fff7e6" },
  middle: { flexGrow: 1, gap: 8, paddingHorizontal: 12, paddingTop: 7, paddingBottom: 6 },
  footer: { gap: 10, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 6 },
  notice: {
    marginTop: -5, fontFamily: "NunitoSans_400Regular", fontSize: 11, lineHeight: 14, color: "#52605e", textAlign: "center",
  },
  moreRow: { height: 0, width: "100%", alignItems: "center", justifyContent: "flex-end", zIndex: 5 },
  more: {
    position: "absolute", bottom: 4, right: 6, width: 48, height: 48, borderRadius: 24, alignItems: "center",
    justifyContent: "center", backgroundColor: TEAL, borderWidth: 2, borderColor: "white",
  },
  button: {
    minHeight: 56, borderRadius: 20, flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  main: { backgroundColor: TEAL },
  quiet: { backgroundColor: "white", borderWidth: 1.5, borderColor: "#c9d8d5" },
  wide: { flex: 1 },
  narrow: { width: 60, paddingHorizontal: 0 },
  buttonText: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 20, lineHeight: 25, color: TEAL, textAlign: "center", flexShrink: 1 },
  steps: { flexDirection: "row", alignItems: "center", gap: 10 },
  part: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 15, lineHeight: 20, color: INK },
  bars: { flex: 1, flexDirection: "row", gap: 4 },
  bar: { flex: 1, height: 8, borderRadius: 4, backgroundColor: "#e0dacb" },
  sayRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  lion: { width: 54, height: 62 },
  bubble: {
    flex: 1, minHeight: 62, justifyContent: "center", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: "white", borderWidth: 1.5, borderColor: "#ebe4d3",
  },
  plainSay: {
    flex: 1, minHeight: 56, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: "white", borderLeftWidth: 4, borderLeftColor: TEAL,
  },
  lookAgain: { borderColor: "#ffc83d", borderWidth: 2.5 },
});
// The one look with the intelligent home on (Soft Mint): the frame round the lesson; the pictures and
// what there is to touch in the middle stay the same.
const mint = {
  ...s,
  ...StyleSheet.create({
    page: { flex: 1, backgroundColor: MINT.mint1 },
    top: { alignItems: "center", backgroundColor: MINT.mint1 },
    heading: { ...s.heading, fontSize: 16, color: INK_SOFT },
    prompt: { color: TEXT },
    close: {
      width: 48, height: 48, borderRadius: 10, alignItems: "center", justifyContent: "center",
      backgroundColor: "rgba(255,255,255,0.72)", borderWidth: 1.5, borderColor: MINT.edge,
    },
    paper: { flex: 1, alignItems: "center", backgroundColor: PAPER },
    notice: { ...s.notice, fontFamily: "NunitoSans_700Bold", fontSize: 14, lineHeight: 18, color: INK_SOFT },
    button: { ...s.button, borderRadius: 10 },
    quiet: { backgroundColor: "white", borderWidth: 1.5, borderColor: MINT.edge },
    bar: { ...s.bar, backgroundColor: MINT.mint2 },
    bubble: { ...s.bubble, borderRadius: 10, borderColor: MINT.line },
  }),
};
const useStyles = () => (useSketch() ? mint : s);
