import { WRAGGIES } from "./brandTheme";
// Reading and comprehension screen (docs/mobile/integration/17-reading-comprehension-redesign.md).
//
// A reusable frame for one reading question: a wooden title board, the prototype notice, two
// tabs ("Leesstuk" / "Vraag"), the passage card and the question card, and one fixed button at
// the bottom. It only arranges what it is given. The question, its answer input, help and the
// single submit call stay with the practice screen (LivePractice.js), so marking, hints, help,
// replay and XP work exactly as before. Switching tabs, scrolling or rereading sends nothing.
//
// Artwork (docs/mobile/integration/18-reading-graphics-production-handoff.md): the approved
// wooden reading sign with the live, translated title on top, the hint bulb, two foliage corners
// and the child's own chosen companion. Decoration never covers text or buttons and is left out
// on small screens. The genre icons and the heritage picture in assets/reading are not used: the
// server sends no reliable genre, and the heritage picture must not stand in for a passage photo.
import React, { useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Mascot from "./Mascot";
import { DramaHeader, DramaPassage } from "./DramaReading";
import { StoryHeader, StoryPassage } from "./StoryReading";
import { DiaryHeader, DiaryPassage } from "./DiaryReading";
import { PoetryHeader, PoetryPassage } from "./PoetryReading";
import { NewspaperHeader, NewspaperPassage } from "./NewspaperReading";
import { InformationHeader, InformationPassage } from "./InformationReading";
import { InstructionsHeader, InstructionsPassage } from "./InstructionsReading";
import { mascotExpression } from "./mascotAssets";
const { chrome, scriptLines } = require("./readingPassage.cjs");
const { bannerSize } = require("./illustratedReadingLayout.cjs");

const SIGN = require("./assets/reading/reading-sign.webp");
const SIGN_RATIO = 427 / 1280;
const BULB = require("./assets/reading/hint-bulb.webp");
const FOLIAGE_LEFT = require("./assets/reading/foliage-left.webp");
const FOLIAGE_RIGHT = require("./assets/reading/foliage-right.webp");

const C = {
  teal: WRAGGIES.teal,
  cream: "#FFF7E6",
  gold: WRAGGIES.gold,
  lavender: "#8B80E8",
  ink: WRAGGIES.ink,
  muted: "#526D67",
};

function Tab({ label, icon, selected, onPress, illustrated }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        s.tab,
        illustrated && s.illustratedTab,
        selected && (illustrated ? s.illustratedTabSelected : s.tabSelected),
      ]}
    >
      {!illustrated && <Ionicons name={icon} size={20} color={C.teal} />}
      <Text style={[s.tabLabel, illustrated && selected && s.illustratedTabLabel]}>{label}</Text>
    </Pressable>
  );
}

// Title size: as large as the board allows, aiming for one line in the blank area (53% of the
// sign's width), never below 16. Longer titles or large system text wrap to a second line.
function signFont(title, signWidth) {
  const fit = (signWidth * 0.53) / (Math.max(8, title.length) * 0.72);
  return Math.round(Math.max(16, Math.min(signWidth * 0.068, fit)));
}

// The existing Hint control, drawn as a pill with the bulb. Same label, same handler, same
// disabled rule; the caller decides whether a hint is allowed at all.
export function HintPill({ label, disabled, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.hint, disabled && s.hintDisabled]}
    >
      <Image source={BULB} style={s.bulb} resizeMode="contain" />
      <Text style={s.hintLabel}>{label}</Text>
    </Pressable>
  );
}

function Paragraph({ p, words, script }) {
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
  if (script) {
    return (
      <View style={s.script}>
        {scriptLines(p.text).map((line, i) => (
          <Text key={i} style={[s.body, line.stage && s.stageDirection]}>
            {line.speaker && <Text style={s.speaker}>{line.speaker}</Text>}
            {line.rest}
          </Text>
        ))}
      </View>
    );
  }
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
  buddy,
}) {
  const words = chrome(lang);
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const gutter = width < 360 ? 12 : 16;
  const [frameWidth, setFrameWidth] = useState(Math.min(width, 720));
  // Shorter phones get a smaller sign so more of the passage shows.
  const compact = height < 740 || fontScale > 1.2;
  const signWidth = Math.min(frameWidth - gutter * 2, compact ? 220 : 330);
  const signHeight = signWidth * SIGN_RATIO;
  // The track ends 21dp above the header bottom; the rope tips have ~6% top padding.
  // Lift the board into that space so the ropes meet the track without covering its fill.
  const signLift = Math.round(21 + signHeight * 0.06);
  const footerPadding = Math.max(12, insets.bottom + 8);
  // Small phones keep every pixel for the passage: no foliage and no companion in the footer.
  const roomy = width >= 360 && height >= 740 && fontScale <= 1.2;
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
  const drama = layout.drama === true;
  const story = layout.story === true;
  const diary = layout.diary === "personal" || layout.diary === "observation-log";
  const illustrated = story && (!!layout.illustration || layout.storyPlaceholder === true);
  const poetry = !!layout.poetry;
  const newspaper = !!layout.newspaper;
  const information = !!layout.information;
  const instructions = !!layout.instructions;
  const diaryChrome = illustrated || diary || poetry || newspaper || information || instructions;
  const imageSize = bannerSize(frameWidth, gutter);
  return (
    <View
      style={[s.root, diaryChrome && s.illustratedRoot, hidden && { display: "none" }]}
    >
      <View style={frame} onLayout={(e) => setFrameWidth(e.nativeEvent.layout.width)}>
        {instructions ? (
          <InstructionsHeader width={Math.max(1, frameWidth - gutter * 2)} compact={compact} label={words.instructionsBoard} />
        ) : information ? (
          <InformationHeader width={Math.max(1, frameWidth - gutter * 2)} compact={compact} label={words.informationBoard} />
        ) : newspaper ? (
          <NewspaperHeader width={Math.max(1, frameWidth - gutter * 2)} compact={compact} label={words.newspaperBoard} />
        ) : poetry ? (
          <PoetryHeader
            width={Math.max(1, frameWidth - gutter * 2)}
            compact={compact}
            label={layout.poetry.neutralHeader ? words.board : words.poetryBoard}
          />
        ) : diary ? (
          <DiaryHeader
            width={Math.max(1, frameWidth - gutter * 2)}
            compact={compact}
            label={words.diaryBoard}
          />
        ) : illustrated ? (
          <Text accessibilityRole="header" style={s.illustratedHeading}>
            {words.board}
          </Text>
        ) : drama ? (
          <DramaHeader width={Math.max(1, frameWidth - gutter * 2)} compact={compact} />
        ) : story ? (
          <StoryHeader
            width={Math.max(1, frameWidth - gutter * 2)}
            compact={compact}
            label={words.storyBoard}
          />
        ) : (
          <>
            <View
              style={[s.headerBand, { height: signHeight * 0.66 - signLift }]}
              pointerEvents="none"
            />
            <View style={[s.sign, { width: signWidth, height: signHeight, marginTop: -signLift }]}>
              <Image source={SIGN} style={s.signImage} resizeMode="contain" />
              {/* The blank part of the board: about 32-85% across and 36-73% down the picture. */}
              <View style={s.signTextBox}>
                <Text
                  accessibilityRole="header"
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.5}
                  style={[s.signText, { fontSize: signFont(words.board, signWidth) }]}
                >
                  {words.board}
                </Text>
              </View>
            </View>
          </>
        )}
        <Text style={[s.instruction, diaryChrome && s.illustratedInstruction]}>
          {words.instruction}
        </Text>
        {showsDraft && (
          <Text style={s.notice}>
            {lang
              ? "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie"
              : "Prototype - content not yet teacher-reviewed"}
          </Text>
        )}
        <View
          accessibilityRole="tablist"
          style={[s.tabs, diaryChrome && s.illustratedTabs]}
        >
          <Tab
            label={words.readingTab}
            icon="book-outline"
            selected={reading}
            illustrated={diaryChrome}
            onPress={() => setTab("reading")}
          />
          <Tab
            label={words.questionTab}
            icon="help-circle-outline"
            selected={!reading}
            illustrated={diaryChrome}
            onPress={() => setTab("question")}
          />
        </View>
      </View>
      {/* Both views stay mounted, so scroll position and the chosen answer survive a switch. */}
      <ScrollView
        ref={readingRef}
        style={[s.scroll, !reading && s.gone]}
        contentContainerStyle={[
          frame,
          s.scrollContent,
          diaryChrome && s.illustratedScrollContent,
        ]}
        onScroll={remember("reading")}
        scrollEventThrottle={100}
        nestedScrollEnabled
        onLayout={() => {
          const y = memory?.get("reading");
          if (y) readingRef.current?.scrollTo({ y, animated: false });
        }}
      >
        <View
          style={[
            s.card,
            story && !illustrated && s.storyCard,
            (illustrated || instructions) && s.illustratedCard,
            (diary || poetry || newspaper || information) && s.diaryCard,
            (newspaper || information) && { padding: 0, borderWidth: 0 },
          ]}
        >
          {instructions ? (
            <InstructionsPassage layout={layout} />
          ) : information ? (
            <InformationPassage layout={layout} width={frameWidth - gutter * 2} fontScale={fontScale} />
          ) : newspaper ? (
            <NewspaperPassage layout={layout} width={frameWidth - gutter * 2} fontScale={fontScale} />
          ) : poetry ? (
            <PoetryPassage layout={layout} />
          ) : drama ? (
            <DramaPassage layout={layout} />
          ) : diary ? (
            <DiaryPassage
              layout={layout}
              frameWidth={frameWidth}
              gutter={gutter}
              fontScale={fontScale}
            />
          ) : story ? (
            <StoryPassage layout={layout} imageSize={imageSize} />
          ) : (
            <>
              {!!layout.title && (
                <Text accessibilityRole="header" style={s.title}>
                  {layout.title}
                </Text>
              )}
              {layout.paragraphs.map((p, i) => (
                <Paragraph key={i} p={p} words={words} script={layout.script} />
              ))}
            </>
          )}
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
            <Ionicons name="help-circle-outline" size={18} color={WRAGGIES.teal} />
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
      <View style={[frame, s.footer, { paddingBottom: footerPadding }]}>
        {roomy && !diaryChrome && (
          <View pointerEvents="none" style={s.decor}>
            <Image source={FOLIAGE_LEFT} style={s.foliageLeft} resizeMode="contain" />
            <Image source={FOLIAGE_RIGHT} style={s.foliageRight} resizeMode="contain" />
          </View>
        )}
        <View style={s.footerRow}>
          {roomy && !diaryChrome && !!buddy && (
            <View
              pointerEvents="none"
              style={[s.mascotSlot, { transform: [{ translateY: footerPadding - 8 }] }]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Mascot source={mascotExpression(buddy, "full")} style={s.mascot} />
            </View>
          )}
          <View style={s.ctaSlot}>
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
                <Text style={[s.ctaText, (confirmDisabled || busy) && s.ctaTextDisabled]}>
                  {words.confirm}
                </Text>
                <Ionicons
                  name="checkmark"
                  size={24}
                  color={confirmDisabled || busy ? "#8A7A63" : C.ink}
                />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, minHeight: 0 },
  illustratedRoot: { backgroundColor: C.cream },
  illustratedHeading: {
    color: C.teal,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 21,
    lineHeight: 26,
    textAlign: "center",
    textTransform: "uppercase",
  },
  illustratedInstruction: { fontSize: 15, marginTop: 2 },
  illustratedTabs: { marginTop: 10, marginBottom: 8, padding: 2 },
  illustratedTab: { minHeight: 40 },
  illustratedTabSelected: { backgroundColor: C.teal },
  illustratedTabLabel: { color: "white" },
  illustratedScrollContent: { paddingTop: 4, paddingBottom: 12 },
  illustratedCard: { padding: 12, gap: 10 },
  diaryCard: { padding: 8, backgroundColor: C.cream, shadowOpacity: 0, elevation: 0 },
  headerBand: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: C.teal,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  frame: { width: "100%", maxWidth: 720, alignSelf: "center" },
  sign: { alignSelf: "center" },
  signImage: { width: "100%", height: "100%" },
  signTextBox: {
    position: "absolute",
    left: "32%",
    right: "15%",
    top: "36%",
    bottom: "27%",
    alignItems: "center",
    justifyContent: "center",
  },
  signText: {
    color: C.cream,
    fontFamily: "NunitoSans_800ExtraBold",
    textTransform: "uppercase",
    textShadowColor: "#583319",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
    textAlign: "center",
  },
  instruction: {
    marginTop: 2,
    color: C.muted,
    fontFamily: "NunitoSans_400Regular",
    fontSize: 16,
    textAlign: "center",
  },
  notice: {
    marginTop: 6,
    alignSelf: "center",
    color: WRAGGIES.ink,
    backgroundColor: WRAGGIES.softGold,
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
    marginTop: 8,
    marginBottom: 6,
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
  scroll: { flex: 1, minHeight: 0 },
  gone: { display: "none" },
  scrollContent: { paddingTop: 4, paddingBottom: 24 },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: "#EFE6D2",
    shadowColor: WRAGGIES.ink,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  storyCard: {
    backgroundColor: C.cream,
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  title: { color: C.ink, fontFamily: "NunitoSans_800ExtraBold", fontSize: 26, lineHeight: 32 },
  byline: { color: C.muted, fontFamily: "NunitoSans_400Regular", fontSize: 15, marginTop: -6 },
  body: { color: C.ink, fontFamily: "NunitoSans_400Regular", fontSize: 18, lineHeight: 27 },
  script: { gap: 6 },
  speaker: { fontFamily: "NunitoSans_800ExtraBold" },
  stageDirection: { fontStyle: "italic", color: C.muted },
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
  hint: {
    minHeight: 48,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: "#DDF0E8",
    borderWidth: 1,
    borderColor: "#B9DCCD",
  },
  hintDisabled: { opacity: 0.5 },
  bulb: { width: 26, height: 26 },
  hintLabel: { color: C.teal, fontFamily: "NunitoSans_800ExtraBold", fontSize: 17 },
  footer: { paddingTop: 4, backgroundColor: C.cream },
  // Foliage sits behind the footer controls and never takes touches.
  decor: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" },
  foliageLeft: { position: "absolute", left: 0, bottom: 0, width: 116, height: 85 },
  foliageRight: { position: "absolute", right: 0, bottom: 0, width: 104, height: 73 },
  footerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  // The slot ends 8dp into the footer padding. The translateY above uses the remaining
  // padding to align the full-body companion with the foliage base, not the button centre.
  mascotSlot: { alignSelf: "flex-end", marginBottom: -8 },
  mascot: { width: 102, height: 106 },
  ctaSlot: { flex: 1 },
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
  // Solid (not see-through), so the foliage behind never shows through a disabled button.
  ctaDisabled: { backgroundColor: "#FBE3BC" },
  ctaTextDisabled: { color: "#8A7A63" },
  ctaText: {
    flexShrink: 1,
    textAlign: "center",
    color: C.ink,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 19,
  },
});
