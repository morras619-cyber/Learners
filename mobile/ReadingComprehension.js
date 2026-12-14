// Reading and comprehension screen (docs/mobile/integration/17-reading-comprehension-redesign.md).
//
// A reusable frame for one reading question: a wooden title board, the prototype notice, two
// tabs ("Leesstuk" / "Vraag"), the passage card and the question card, and one fixed button at
// the bottom. It only arranges what it is given. The question, its answer input, help and the
// single submit call stay with the practice screen (LivePractice.js), so marking, hints, help,
// replay and XP work exactly as before. Switching tabs, scrolling or rereading sends nothing.
import React, { useRef, useState } from "react";
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const { chrome } = require("./readingPassage.cjs");

const C = {
  teal: "#105B56",
  cream: "#FFF7E6",
  gold: "#FFB84D",
  lavender: "#8B80E8",
  ink: "#193C38",
  muted: "#526D67",
};

function Tab({ label, icon, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[s.tab, selected && s.tabSelected]}
    >
      <Ionicons name={icon} size={20} color={C.teal} />
      <Text style={s.tabLabel}>{label}</Text>
    </Pressable>
  );
}

function Paragraph({ p, words }) {
  if (p.kind === "byline") return <Text style={s.byline}>{p.text}</Text>;
  if (p.kind === "picture")
    return (
      <View
        style={s.picture}
        accessible
        accessibilityLabel={words.pictureNote + ". " + p.label + ": " + p.text}
      >
        <Ionicons name="image-outline" size={22} color={C.teal} />
        <Text style={s.pictureText}>
          <Text style={s.pictureLabel}>{p.label}: </Text>
          {p.text}
        </Text>
      </View>
    );
  return <Text style={s.body}>{p.text}</Text>;
}

// memory: the parent's Map for this question (tab and scroll positions), so a help step that
// redraws the question keeps the child where they were.
export default function ReadingComprehension({
  lang,
  layout,
  showsDraft,
  busy,
  hidden,
  memory,
  question,
  confirmDisabled,
  onConfirm,
}) {
  const words = chrome(lang);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const gutter = width < 360 ? 12 : 16;
  const [tab, setTabState] = useState(() => memory?.get("tab") || "reading");
  const readingRef = useRef(null);
  const questionRef = useRef(null);
  const setTab = (next) => {
    memory?.set("tab", next);
    setTabState(next);
  };
  const remember = (which) => (e) => memory?.set(which, e.nativeEvent.contentOffset.y);
  const frame = [s.frame, { paddingHorizontal: gutter }];
  const reading = tab === "reading";
  return (
    <View style={[s.root, hidden && { display: "none" }]}>
      <View style={frame}>
        <ImageBackground
          source={require("./assets/adventure/wood.webp")}
          imageStyle={s.boardImage}
          style={s.board}
        >
          <Ionicons
            name="book"
            size={26}
            color={C.cream}
            accessible
            accessibilityLabel={words.readingTab}
          />
          <Text accessibilityRole="header" style={s.boardText}>
            {words.board}
          </Text>
        </ImageBackground>
        <Text style={s.instruction}>{words.instruction}</Text>
        {showsDraft && (
          <Text style={s.notice}>
            {lang
              ? "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"
              : "Prototype - content not yet teacher-reviewed"}
          </Text>
        )}
        <View accessibilityRole="tablist" style={s.tabs}>
          <Tab
            label={words.readingTab}
            icon="book-outline"
            selected={reading}
            onPress={() => setTab("reading")}
          />
          <Tab
            label={words.questionTab}
            icon="help-circle-outline"
            selected={!reading}
            onPress={() => setTab("question")}
          />
        </View>
      </View>
      {/* Both views stay mounted, so scroll position and the chosen answer survive a switch. */}
      <ScrollView
        ref={readingRef}
        style={[s.scroll, !reading && s.gone]}
        contentContainerStyle={[frame, s.scrollContent]}
        onScroll={remember("reading")}
        scrollEventThrottle={100}
        nestedScrollEnabled
        onLayout={() => {
          const y = memory?.get("reading");
          if (y) readingRef.current?.scrollTo({ y, animated: false });
        }}
      >
        <View style={s.card}>
          {!!layout.title && (
            <Text accessibilityRole="header" style={s.title}>
              {layout.title}
            </Text>
          )}
          {layout.paragraphs.map((p, i) => (
            <Paragraph key={i} p={p} words={words} />
          ))}
        </View>
      </ScrollView>
      <ScrollView
        ref={questionRef}
        style={[s.scroll, reading && s.gone]}
        contentContainerStyle={[frame, s.scrollContent]}
        keyboardShouldPersistTaps="handled"
        onScroll={remember("question")}
        scrollEventThrottle={100}
        nestedScrollEnabled
        onLayout={() => {
          const y = memory?.get("question");
          if (y) questionRef.current?.scrollTo({ y, animated: false });
        }}
      >
        <View style={s.card}>
          <View style={s.badge}>
            <Ionicons name="help-circle-outline" size={18} color="#4B3FB0" />
            <Text style={s.badgeText}>{words.questionBadge}</Text>
          </View>
          {question}
          <Pressable
            accessibilityRole="button"
            onPress={() => setTab("reading")}
            style={s.readAgain}
          >
            <Text style={s.readAgainText}>{words.readAgain}</Text>
          </Pressable>
          <Text style={s.readAgainNote}>{words.readAgainNote}</Text>
        </View>
      </ScrollView>
      <View style={[frame, s.footer, { paddingBottom: Math.max(12, insets.bottom + 8) }]}>
        {reading ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={words.goToQuestion}
            onPress={() => setTab("question")}
            style={s.cta}
          >
            <Text style={s.ctaText}>{words.goToQuestion}</Text>
            <Ionicons name="arrow-forward" size={24} color={C.ink} />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={words.confirm}
            accessibilityState={{ disabled: !!(confirmDisabled || busy) }}
            disabled={confirmDisabled || busy}
            onPress={onConfirm}
            style={[s.cta, (confirmDisabled || busy) && s.ctaDisabled]}
          >
            <Text style={s.ctaText}>{words.confirm}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, minHeight: 420 },
  frame: { width: "100%", maxWidth: 720, alignSelf: "center" },
  board: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: "#DDA66A",
    borderRadius: 16,
    alignSelf: "center",
    minWidth: "70%",
  },
  boardImage: { borderRadius: 14 },
  boardText: {
    color: C.cream,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 25,
    textTransform: "uppercase",
    textShadowColor: "#583319",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
    flexShrink: 1,
    textAlign: "center",
  },
  instruction: {
    marginTop: 8,
    color: C.muted,
    fontFamily: "NunitoSans_400Regular",
    fontSize: 16,
    textAlign: "center",
  },
  notice: {
    marginTop: 8,
    alignSelf: "center",
    color: "#4B3FB0",
    backgroundColor: "#EEEBFC",
    fontFamily: "NunitoSans_400Regular",
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    overflow: "hidden",
  },
  tabs: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 8,
    padding: 4,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E4DCC8",
    backgroundColor: "#F8EFDB",
  },
  tab: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
  },
  tabSelected: { backgroundColor: C.gold },
  tabLabel: { color: C.teal, fontFamily: "NunitoSans_800ExtraBold", fontSize: 17 },
  scroll: { flex: 1 },
  gone: { display: "none" },
  scrollContent: { paddingTop: 4, paddingBottom: 24 },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: "#EFE6D2",
    shadowColor: "#193C38",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  title: { color: C.ink, fontFamily: "NunitoSans_800ExtraBold", fontSize: 26, lineHeight: 32 },
  byline: { color: C.muted, fontFamily: "NunitoSans_400Regular", fontSize: 15, marginTop: -6 },
  body: { color: C.ink, fontFamily: "NunitoSans_400Regular", fontSize: 18, lineHeight: 27 },
  picture: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    backgroundColor: "#F2F8F5",
    borderRadius: 14,
    padding: 12,
  },
  pictureText: {
    flex: 1,
    color: C.muted,
    fontFamily: "NunitoSans_400Regular",
    fontStyle: "italic",
    fontSize: 14,
    lineHeight: 20,
  },
  pictureLabel: { fontFamily: "NunitoSans_700Bold", fontStyle: "normal" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "#EEEBFC",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { color: "#4B3FB0", fontFamily: "NunitoSans_800ExtraBold", fontSize: 14 },
  readAgain: { minHeight: 48, justifyContent: "center", alignSelf: "center" },
  readAgainText: {
    color: C.teal,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 17,
    textDecorationLine: "underline",
    textAlign: "center",
  },
  readAgainNote: {
    marginTop: -8,
    color: C.muted,
    fontFamily: "NunitoSans_400Regular",
    fontStyle: "italic",
    fontSize: 14,
    textAlign: "center",
  },
  footer: { paddingTop: 10, backgroundColor: C.cream },
  cta: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: C.gold,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  ctaDisabled: { opacity: 0.5 },
  ctaText: { color: C.ink, fontFamily: "NunitoSans_800ExtraBold", fontSize: 20 },
});
