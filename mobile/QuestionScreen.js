import { WRAGGIES } from "./brandTheme";
import { mascotExpression } from "./mascotAssets";
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ImageBackground,
  StyleSheet,
  useWindowDimensions,
  Animated,
  Vibration,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Mascot from "./Mascot";
import { useLearningMotion, SplitLesson, AnswerCard, FeedbackBurst } from "./LearningMotion";
const { items, transition, initial } = require("./questionPreview.cjs");
const C = { teal: WRAGGIES.teal, cream: "#FFF7E6", ink: WRAGGIES.ink, purple: "#8B80E8", gold: WRAGGIES.gold };
function Fraction({ value }) {
  const [n, d] = value.split("/");
  return (
    <View accessible accessibilityLabel={value} style={s.fraction}>
      <Text style={s.number}>{n}</Text>
      <View style={s.line} />
      <Text style={s.number}>{d}</Text>
    </View>
  );
}
function Bar({ parts, filled }) {
  return (
    <View accessible accessibilityLabel={filled + " / " + parts} style={s.bar}>
      {Array.from({ length: parts }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            backgroundColor: i < filled ? C.purple : "#fff",
            borderRightWidth: i === parts - 1 ? 0 : 1,
            borderColor: C.ink,
          }}
        />
      ))}
    </View>
  );
}
export default function QuestionScreen({ lang, buddy, onClose }) {
  const [state, setState] = useState(initial);
  const [vibrate, setVibrate] = useState(false);
  const [split, setSplit] = useState(false);
  const [request, setRequest] = useState(null);
  const bubble = useState(() => new Animated.Value(1))[0];
  const scrollOffset = useRef(0);
  const bubbleRef = useRef(null);
  const scrollFrame = useRef(null);
  useEffect(
    () => () => {
      if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    },
    [],
  );
  const scroll = useRef(null);
  const motion = useLearningMotion();
  const reaction = useState(() => new Animated.Value(0))[0];
  const fade = useState(() => new Animated.Value(1))[0];
  // A new question starts with the split view closed: send() resets it on "next" and "restart",
  // the only actions that change the question.
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    fade.setValue(motion ? 0 : 1);
    const a = Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [state.index, state.done, motion, fade]);
  useEffect(() => {
    reaction.setValue(0);
    if (!state.checked || state.done || !motion) return;
    const a = Animated.sequence([
      Animated.timing(reaction, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.spring(reaction, { toValue: 0, useNativeDriver: true, speed: 12, bounciness: 8 }),
    ]);
    a.start();
    return () => {
      a.stop();
      reaction.setValue(0);
    };
  }, [state.checked, state.done, motion, reaction]);
  const { width, fontScale } = useWindowDimensions();
  const t = (en, af) => (lang ? af : en);
  const item = items[state.index];
  const message = state.done
    ? null
    : state.checked
      ? state.selected === item.correct
        ? t("Brilliant work!", "Puik gedoen!")
        : t("Almost! Let me help you.", "Amper! Laat ek jou help.")
      : request === "unsure"
        ? t(
            "That’s okay! Let’s figure it out together.",
            "Dis reg! Kom ons vind saam die antwoord.",
          )
        : request === "show"
          ? t("Watch how we split each piece.", "Kyk hoe ons elke deel verdeel.")
          : request === "hint"
            ? item.hint[lang]
            : null;
  useEffect(() => {
    if (!message) return;
    bubble.setValue(motion ? 0 : 1);
    const a = Animated.spring(bubble, {
      toValue: 1,
      useNativeDriver: true,
      speed: 16,
      bounciness: 7,
    });
    a.start();
    return () => a.stop();
  }, [message, motion, bubble]);
  const reveal = () => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = null;
      const node = bubbleRef.current;
      const host = scroll.current;
      if (!node || !host) return;
      node.measureInWindow((x, y) => {
        host.measureInWindow((sx, sy) => {
          if (bubbleRef.current === node)
            host.scrollTo({ y: Math.max(0, scrollOffset.current + y - sy - 12), animated: motion });
        });
      });
    });
  };
  const send = (type, value) => {
    if (["hint", "show", "unsure"].includes(type)) {
      setRequest(type);
      if (message) reveal();
    }
    if (type === "next" || type === "restart") setRequest(null);
    if (vibrate && (type === "select" || type === "check")) Vibration.vibrate(25);
    if (type === "restart" || type === "next") setSplit(false);
    setState((old) => transition(old, { type, value }));
  };
  const stacked = width < 360 || fontScale > 1.3;
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Back", "Terug")}
          onPress={onClose}
          style={s.back}
        >
          <Ionicons name="arrow-back" size={26} color="white" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.white}>{t("Grade 6 • Maths", "Graad 6 • Wiskunde")}</Text>
          <Text style={s.headerSub}>{t("Fractions", "Breuke")}</Text>
        </View>
        <View style={s.progress}>
          <Text style={s.white}>
            {state.done
              ? t("Complete", "Voltooi")
              : t("Question", "Vraag") + " " + (state.index + 1) + " / " + items.length}
          </Text>
          <View style={s.dots}>
            {items.map((_, i) => (
              <View
                key={i}
                style={[s.dot, { backgroundColor: i <= state.index ? C.gold : "#789C99" }]}
              />
            ))}
          </View>
        </View>
      </View>
      <ImageBackground
        source={require("./assets/adventure/academy.webp")}
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <ScrollView
          ref={scroll}
          onScroll={(e) => {
            scrollOffset.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          contentContainerStyle={s.scroll}
        >
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: vibrate }}
            onPress={() => setVibrate((v) => !v)}
            style={s.preference}
          >
            <Text style={s.body}>
              {t("Vibration", "Vibrasie")}: {vibrate ? t("On", "Aan") : t("Off", "Af")}
            </Text>
          </Pressable>
          <Animated.View style={{ opacity: fade, gap: 12 }}>
            <Text style={s.preview}>
              {t(
                "Learning preview • no XP or progress saved",
                "Leervoorskou • geen XP of vordering gestoor nie",
              )}
            </Text>
            <ImageBackground
              source={require("./assets/adventure/wood.webp")}
              imageStyle={{ borderRadius: 16 }}
              style={s.sign}
            >
              <Text accessibilityRole="header" style={s.signText}>
                {t("Equivalent fractions", "Gelykwaardige breuke")}
              </Text>
            </ImageBackground>
            <View style={s.panel}>
              {state.done ? (
                <>
                  <Text style={s.question}>{t("Activity complete!", "Aktiwiteit voltooi!")}</Text>
                  <Mascot
                    source={mascotExpression(buddy, "excited")}
                    style={{ width: 130, height: 150, alignSelf: "center" }}
                  />
                  <Text style={s.body}>
                    {t("You explored equivalent fractions.", "Jy het gelykwaardige breuke verken.")}
                  </Text>
                  <ActionButton
                    label={t("Try again", "Probeer weer")}
                    icon="refresh"
                    onPress={() => send("restart")}
                    style={s.gold}
                  />
                  <ActionButton
                    label={t("Back to learning", "Terug na leer")}
                    icon="arrow-back"
                    onPress={onClose}
                    style={s.help}
                  />
                </>
              ) : (
                <>
                  <Text accessibilityRole="header" style={s.question}>
                    {t("Which fraction is equivalent to", "Watter breuk is gelykwaardig aan")}{" "}
                    {item.base}?
                  </Text>
                  <View style={[s.visual, stacked && { flexDirection: "column" }]}>
                    <View style={s.mascotStage}>
                      <Animated.View
                        style={{
                          flex: 1,
                          transform: [
                            {
                              translateY: reaction.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, state.selected === item.correct ? -14 : -4],
                              }),
                            },
                          ],
                        }}
                      >
                        <Mascot
                          source={mascotExpression(
                            buddy,
                            state.checked && state.selected === item.correct
                              ? "excited"
                              : "neutral",
                          )}
                          style={{ width: "100%", height: "100%" }}
                        />
                      </Animated.View>
                      <ImageBackground
                        source={require("./assets/adventure/wood.webp")}
                        imageStyle={{ borderRadius: 5 }}
                        style={s.rail}
                      />
                    </View>
                    <View
                      style={{
                        flex: 1,
                        minWidth: 0,
                        gap: 8,
                        alignSelf: "stretch",
                        justifyContent: "center",
                      }}
                    >
                      {message && (
                        <View
                          ref={bubbleRef}
                          collapsable={false}
                          onLayout={() => {
                            if (!state.checked) reveal();
                          }}
                        >
                          <Animated.View
                            style={[
                              s.bubble,
                              {
                                opacity: bubble,
                                transform: [
                                  {
                                    scale: bubble.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [0.92, 1],
                                    }),
                                  },
                                ],
                              },
                            ]}
                          >
                            <View style={[s.tail, stacked && s.tailTop]} />
                            <Text accessibilityLiveRegion="polite" style={s.bubbleText}>
                              {message}
                            </Text>
                          </Animated.View>
                        </View>
                      )}
                      <Bar parts={item.parts} filled={item.filled} />
                      <Fraction value={item.base} />
                    </View>
                  </View>
                  <View style={s.grid}>
                    {item.choices.map((choice, i) => (
                      <AnswerCard
                        key={state.index + "-" + choice}
                        motion={motion}
                        selected={state.selected === i}
                        checked={state.checked}
                        correct={i === item.correct}
                        label={choice}
                        onPress={() => send("select", i)}
                        style={[
                          s.choice,
                          { width: stacked ? "100%" : "48%" },
                          state.selected === i && s.selected,
                          state.checked && i === item.correct && s.correct,
                          state.checked && state.selected === i && i !== item.correct && s.wrong,
                        ]}
                      >
                        <Fraction value={choice} />
                      </AnswerCard>
                    ))}
                  </View>

                  {(state.help === 2 || state.checked) && (
                    <View accessibilityLiveRegion="polite" style={s.feedback}>
                      {state.checked && (
                        <>
                          <FeedbackBurst
                            motion={motion}
                            correct={state.selected === item.correct}
                          />
                          <Text style={s.question}>
                            {state.selected === item.correct
                              ? t("Well done!", "Mooi gedoen!")
                              : t("Let’s work it out together", "Kom ons werk dit saam uit")}
                          </Text>
                        </>
                      )}
                      <SplitLesson
                        item={item}
                        lang={lang}
                        motion={motion}
                        split={split}
                        onSplit={() => setSplit((v) => !v)}
                      />
                    </View>
                  )}
                </>
              )}
            </View>
          </Animated.View>
          {!state.done && (
            <>
              {!state.checked && (
                <View style={s.tools}>
                  <ActionButton
                    label={t("Not sure", "Nie seker nie")}
                    icon="help-circle-outline"
                    onPress={() => send("unsure")}
                    style={s.help}
                  />
                  <ActionButton
                    label={t("Hint", "Wenk")}
                    icon="bulb-outline"
                    onPress={() => send("hint")}
                    style={s.hint}
                  />
                  <ActionButton
                    label={t("Show me how", "Wys my hoe")}
                    icon="book-outline"
                    onPress={() => send("show")}
                    style={s.help}
                  />
                </View>
              )}
            </>
          )}
        </ScrollView>
        <View style={s.footer}>
          {!state.done && (
            <ActionButton
              label={
                state.checked
                  ? t("Continue", "Gaan voort")
                  : t("Check answer", "Kontroleer antwoord")
              }
              icon={state.checked ? "arrow-forward" : "checkmark"}
              onPress={() => send(state.checked ? "next" : "check")}
              style={s.gold}
              disabled={!state.checked && state.selected === null}
            />
          )}
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}
function ActionButton({ label, icon, onPress, style, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.action, style, disabled && { opacity: 0.5 }]}
    >
      <Ionicons name={icon} size={20} color={C.ink} />
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  bubble: {
    backgroundColor: "#FFFDF5",
    borderColor: WRAGGIES.teal,
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 10,
    marginLeft: 6,
  },
  tail: {
    position: "absolute",
    left: -6,
    top: 18,
    width: 10,
    height: 10,
    backgroundColor: "#FFFDF5",
    borderLeftWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: WRAGGIES.teal,
    transform: [{ rotate: "45deg" }],
  },
  tailTop: { left: "48%", top: -6, transform: [{ rotate: "135deg" }] },
  bubbleText: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 15, color: WRAGGIES.ink },
  preference: { alignSelf: "flex-end", backgroundColor: C.cream, borderRadius: 12, padding: 8 },
  footer: { backgroundColor: C.cream, padding: 10, borderTopWidth: 1, borderColor: "#E5C28A" },
  safe: { flex: 1, backgroundColor: C.teal },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 12,
    backgroundColor: C.teal,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#28736D",
    alignItems: "center",
    justifyContent: "center",
  },
  white: { color: "white", fontFamily: "NunitoSans_800ExtraBold", fontSize: 14 },
  headerSub: { color: "#FFE4B2", fontFamily: "NunitoSans_700Bold", fontSize: 13 },
  progress: { backgroundColor: "#084641", padding: 9, borderRadius: 16, alignItems: "center" },
  dots: { flexDirection: "row", gap: 5, marginTop: 5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  scroll: {
    padding: 12,
    gap: 12,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingBottom: 24,
  },
  preview: {
    color: "white",
    backgroundColor: C.teal,
    textAlign: "center",
    fontSize: 11,
    padding: 5,
    borderRadius: 8,
  },
  sign: { padding: 14, borderWidth: 2, borderColor: "#DDA66A", borderRadius: 16 },
  signText: {
    color: C.cream,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 23,
    textAlign: "center",
    textShadowColor: "#583319",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  panel: {
    backgroundColor: C.cream,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#E5C28A",
    padding: 14,
    gap: 14,
  },
  question: {
    fontSize: 21,
    color: C.ink,
    fontFamily: "NunitoSans_800ExtraBold",
    textAlign: "center",
  },
  visual: { flexDirection: "row", alignItems: "center", gap: 10 },
  mascotStage: { width: 105, height: 130, alignSelf: "center" },
  rail: { position: "absolute", bottom: 0, left: 0, right: 0, height: 9 },
  bar: {
    height: 32,
    borderWidth: 2,
    borderColor: C.ink,
    borderRadius: 5,
    overflow: "hidden",
    flexDirection: "row",
  },
  fraction: { alignItems: "center", alignSelf: "center", minWidth: 32 },
  number: { fontSize: 22, lineHeight: 27, color: C.ink, fontFamily: "NunitoSans_800ExtraBold" },
  line: { height: 2, backgroundColor: C.ink, width: "100%", minWidth: 26 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 9 },
  choice: {
    minHeight: 76,
    backgroundColor: "#FFFDF5",
    borderWidth: 2,
    borderColor: C.teal,
    borderRadius: 16,
    justifyContent: "center",
    padding: 8,
  },
  selected: { backgroundColor: "#FFE4A5", borderColor: "#A66B16" },
  correct: { backgroundColor: "#D5EDDA", borderColor: "#357A48" },
  wrong: { backgroundColor: "#FBE0D9", borderColor: "#B45C4E" },
  tools: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  action: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 48,
    padding: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#C6A675",
  },
  actionText: {
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 14,
    color: C.ink,
    flexShrink: 1,
    textAlign: "center",
  },
  help: { backgroundColor: C.cream, flexGrow: 1 },
  hint: { backgroundColor: WRAGGIES.softGold, flexGrow: 1 },
  gold: { backgroundColor: C.gold, minHeight: 54 },
  feedback: { backgroundColor: "#E9E4FA", borderRadius: 12, padding: 12, gap: 8 },
  body: { fontFamily: "NunitoSans_700Bold", fontSize: 16, color: C.ink, textAlign: "center" },
});
