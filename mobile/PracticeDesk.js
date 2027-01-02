import { usePageLayout } from "./PageScene";
import React, { useEffect, useReducer, useRef, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import BuddyPortrait from "./BuddyPortrait";
import { buddies } from "./mascotAssets";
const { deskBottomPercent, slimBottom } = require("./mascotGrounding.cjs");
import { WRAGGIES } from "./brandTheme";
import { INK, TEXT, useSketch } from "./SketchParts";
const { MINT } = require("./softMint.cjs");

const { tokens, clues, move } = require("./practiceDesk.cjs");
const { quantityOf, boardIds, boardDisplay } = require("./teachingBoard.cjs");
const scene = require("./assets/practice-desk/classroom.webp");
const { teal, ink } = WRAGGIES;

function Tool({ icon, label, onPress, active, disabled, caption = false }) {
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active, disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.tool,
        active && s.active,
        (pressed || disabled) && { opacity: 0.5 },
      ]}
    >
      {icon && <Ionicons name={icon} color={teal} size={21} />}
      {(!icon || caption) && <Text style={s.toolLabel}>{label}</Text>}
    </Pressable>
  );
}

function MarkedQuestion({ prompt, hint, maths, marks = [], toggle, roles }) {
  const s = useStyles();
  const parts = tokens(prompt);
  // Authored roles (teaching scenes) replace keyword clues: never guess emphasis twice.
  const focus = roles ? new Set() : clues(parts, hint, maths);
  return (
    <Text style={s.prompt} accessibilityRole="header">
      {parts.map((part, i) => {
        if (!part.trim()) return part;
        const marked = marks.includes(i);
        const role = roles?.[i];
        return (
          <Text
            key={i}
            suppressHighlighting
            onPress={toggle ? () => toggle(i) : undefined}
            style={[
              focus.has(i) && s.guided,
              role === "clue" && s.guided,
              role === "focus" && s.focusWord,
              role === "hold" && s.holdWord,
              marked && s.yellow,
            ]}
          >
            {part}
          </Text>
        );
      })}
    </Text>
  );
}

// Authored prompt rows become one question; each token keeps its row's attention role.
function rowRoles(rows, attention = []) {
  const text = rows.map((r) => r.text).join("\n");
  const roleOf = (id) => attention.find((g) => g.targets.includes(id))?.role;
  const ranges = [];
  let at = 0;
  for (const r of rows) {
    ranges.push({ start: at, end: at + r.text.length, role: roleOf(r.id) });
    at += r.text.length + 1;
  }
  const roles = [];
  let offset = 0;
  for (const part of tokens(text)) {
    roles.push(ranges.find((g) => offset >= g.start && offset < g.end)?.role);
    offset += part.length;
  }
  return { text, roles };
}

// STB1: each mascot is lowered by its own measured transparent margin, so all ten stand behind
// the ledge at the same depth (mascotGrounding.cjs).
const buddyName = (buddy) => Object.keys(buddies).find((key) => buddies[key] === buddy);
const SLIM_BUDDY = 72;

function Scene({ buddy, value, open, t, width, ready }) {
  const size = Math.min(width, 550);
  return (
    <View style={[s.scene, { width: "100%", maxWidth: size }]}>
      <Image source={scene} resizeMode="stretch" style={s.art} accessible={false} />
      {buddy && (
        <View pointerEvents="none" style={s.behindDesk}>
          <BuddyPortrait
            buddy={buddy}
            style={[s.buddy, { bottom: deskBottomPercent(buddyName(buddy)) }]}
          />
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Open chalkboard", "Maak die skryfbord oop")}
        accessibilityValue={{ text: value }}
        style={s.board}
        onPress={open}
      >
        {!value && <Ionicons name="pencil-outline" size={27} color="#fffdf4" />}
        <Text
          numberOfLines={4}
          adjustsFontSizeToFit
          style={[s.chalk, { fontSize: size * (value ? 0.077 : 0.053) }]}
        >
          {value || ready || t("Tap to work it out", "Tik om dit uit te werk")}
        </Text>
      </Pressable>
    </View>
  );
}

// WUI6: the same desk as a slim wooden strip for narrow portrait screens (opt-in `slim`), so
// the question and its maths stay near the top. Same mascot, same chalkboard, same editor.
function SlimScene({ buddy, value, open, t, ready }) {
  return (
    <View style={s.slim}>
      {buddy && (
        <View pointerEvents="none" style={s.slimSeat}>
          <BuddyPortrait
            buddy={buddy}
            style={[s.slimBuddy, { bottom: slimBottom(buddyName(buddy), SLIM_BUDDY) }]}
          />
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Open chalkboard", "Maak die skryfbord oop")}
        accessibilityValue={{ text: value }}
        style={({ pressed }) => [s.slimBoard, pressed && { opacity: 0.85 }]}
        onPress={open}
      >
        {!value && <Ionicons name="pencil-outline" size={20} color="#fffdf4" />}
        <Text numberOfLines={2} adjustsFontSizeToFit style={[s.chalk, { fontSize: value ? 24 : 20, flexShrink: 1 }]}>
          {value || ready || t("Tap to work it out", "Tik om dit uit te werk")}
        </Text>
      </Pressable>
    </View>
  );
}

const keys = [
  ["7", "8", "9", "÷"],
  ["4", "5", "6", "×"],
  ["1", "2", "3", "−"],
  ["0", ",", "=", "+"],
];
function Editor({ state, write, close, maths, t, prompt, buddy, lang }) {
  const s = useStyles();
  const { width, height } = useWindowDimensions();
  const [numbers, setNumbers] = useState(maths);
  const pad = useRef(null);
  const value = state.value;
  const erase = () => write(Array.from(value).slice(0, -1).join(""));
  const undo = () => write(null);
  const split = usePageLayout().split && numbers;
  const short = height < 700 || width > height;
  return (
    <Modal animationType="none" visible onRequestClose={close}>
      <SafeAreaView style={s.page}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={s.bar}>
            <Tool
              icon="arrow-undo-outline"
              label={t("Undo", "Ontdoen")}
              disabled={!state.history.length}
              onPress={undo}
            />
            <Tool
              icon="trash-outline"
              label={t("Clear board", "Vee die bord skoon")}
              onPress={() => write("")}
            />
            <Tool label={numbers ? "ABC" : "123"} onPress={() => setNumbers(!numbers)} />
            <View style={{ flex: 1 }} />
            <Tool label={t("Done", "Klaar")} onPress={close} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              s.editor,
              split && { maxWidth: 1050, flexDirection: "row", alignItems: "flex-start" },
            ]}
          >
            <View style={split && { flex: 1, minWidth: 0 }}>
              {numbers && !short && value.length < 23 && value.split("\n").length <= 2 ? (
                <Scene
                  width={width}
                  buddy={buddy}
                  value={value}
                  t={t}
                  open={() => setNumbers(false)}
                />
              ) : (
                <View style={s.slate}>
                  {numbers ? (
                    <ScrollView
                      nestedScrollEnabled
                      ref={pad}
                      onContentSizeChange={() => pad.current?.scrollToEnd({ animated: false })}
                    >
                      <Text style={s.chalk}>{value || t("Your working", "Jou uitwerking")}</Text>
                    </ScrollView>
                  ) : (
                    <TextInput
                      multiline
                      autoFocus
                      value={value}
                      onChangeText={write}
                      maxLength={360}
                      autoCorrect={false}
                      spellCheck={false}
                      autoCapitalize="none"
                      accessibilityLabel={t("Your working", "Jou uitwerking")}
                      style={[s.chalk, { flex: 1 }]}
                      selectionColor="#ffda7b"
                    />
                  )}
                </View>
              )}
              <View style={{ padding: 14 }}>{prompt}</View>
            </View>
            {numbers && (
              <View style={[s.pad, split && { flex: 1, marginTop: 0 }]}>
                <View style={s.row}>
                  <Tool label="/" onPress={() => write(value + "/")} />
                  <Tool
                    icon="return-down-back-outline"
                    label={t("New line", "Nuwe reël")}
                    onPress={() => write(value + "\n")}
                  />
                  <View style={{ flex: 1 }} />
                  <Tool icon="backspace-outline" label={t("Erase", "Vee uit")} onPress={erase} />
                </View>
                {keys.map((row) => (
                  <View key={row[0]} style={s.row}>
                    {row.map((key) => {
                      const symbol = key === "," && !lang ? "." : key;
                      return (
                        <Pressable
                          key={key}
                          accessibilityRole="button"
                          accessibilityLabel={symbol}
                          style={({ pressed }) => [s.key, pressed && s.active]}
                          onPress={() => write(value + symbol)}
                        >
                          <Text style={s.digit}>{symbol}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

// Mounted per question, never persisted or included in the answer payload.
// Optional props (WUI5d TeachingScene): `width` sizes the scene to its column instead of the
// window, `bleed` is the parent's horizontal padding, `rows` and `attention` give authored
// prompt rows with highlight roles, and `autoChalk={false}` keeps learner highlighting while
// copying nothing to the chalkboard. `slim` (WUI6) shows the desk as a short strip on narrow
// portrait screens. Defaults keep existing practice screens unchanged.
export default function PracticeDesk({
  buddy,
  lang,
  prompt: text,
  maths,
  hint,
  topic,
  compact,
  disabled,
  width: column,
  bleed = 18,
  rows,
  attention,
  autoChalk = true,
  slim = false,
  board,
  askBoard,
}) {
  const s = useStyles();
  const t = (en, af) => (lang ? af : en);
  const { width: windowWidth } = useWindowDimensions();
  const width = column ?? windowWidth;
  // Astra's wide-screen arrangement (ebcebf2): desk scene on the left, question on the right.
  // Only for ordinary practice screens: a TeachingScene column (`width` given) or the slim
  // desk keeps its own layout.
  const layout = usePageLayout();
  const split = layout.split && !compact && !slim && column == null;
  const authored = rows ? rowRoles(rows, attention) : null;
  const prompt = authored ? authored.text : text;
  const [state, write] = useReducer(move, { value: "", history: [], auto: "", marks: [] });
  const [editing, edit] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const { marks } = state;
  // Smart Teaching Board (docs/specs/wraggies-smart-teaching-board.md): marks pick whole
  // quantities and the server says which steps they unlock. Nothing is copied to the working.
  const parts = tokens(prompt);
  const ids = board ? boardIds(board, parts, marks) : [];
  const [next, setNext] = useState(0);
  // Each answer is kept with the marks it was for, so a step the current marks no longer
  // support is never left on the board (removing a mark shows fewer steps at once).
  const [answer, setAnswer] = useState({ key: "", reveal: null });
  const askRef = useRef(askBoard);
  useEffect(() => {
    askRef.current = askBoard;
  });
  const key = ids.join(",") + "|" + next;
  useEffect(() => {
    const [marked, taps] = key.split("|");
    const wanted = marked ? marked.split(",") : [];
    if (!board || !askRef.current || (wanted.length < 2 && taps === "0")) return;
    let live = true;
    askRef.current(wanted, Number(taps)).then(
      (reveal) => live && setAnswer({ key, reveal }),
      // Any failure leaves the neutral board: marks and manual working still work.
      () => live && setAnswer({ key, reveal: null }),
    );
    return () => {
      live = false;
    };
  }, [key, board]);
  const reveal = answer.key === key ? answer.reveal : null;
  const shown = board ? boardDisplay(board, ids, reveal) : null;
  const toggle = (index) => {
    if (index === null) {
      setNext(0);
      return write({ index: null, prompt, maths: false });
    }
    const group = board ? quantityOf(board, parts, index) : null;
    if (!group) return write({ index, prompt, maths: maths && autoChalk && !board });
    // A quantity such as "R116" is two tokens: they are marked and unmarked together.
    const on = group.some((i) => marks.includes(i));
    for (const i of group) if (marks.includes(i) === on) write({ index: i, prompt, maths: false });
  };
  const question = (
    <MarkedQuestion
      {...{ prompt, maths, hint, marks }}
      roles={authored?.roles}
      toggle={highlight && !disabled ? toggle : undefined}
    />
  );
  return (
    <View style={split && { flexDirection: "row", gap: 14, alignItems: "center" }}>
      {!compact && slim && (
        <SlimScene
          buddy={buddy}
          value={shown?.text || state.value}
          ready={board?.words.ready}
          t={t}
          open={() => !disabled && edit(true)}
        />
      )}
      {!compact && !slim && (
        <View style={split ? { width: "43%" } : { marginHorizontal: -bleed }}>
          <Scene
            width={split ? Math.min(1100, layout.usable) * 0.43 : width}
            buddy={buddy}
            value={shown?.text || state.value}
            ready={board?.words.ready}
            t={t}
            open={() => !disabled && edit(true)}
          />
        </View>
      )}
      <View style={split && { flex: 1, minWidth: 0 }}>
        <View style={s.bar}>
          {compact ? (
            <Tool
              icon="create-outline"
              label={t("Chalkboard", "Skryfbord")}
              caption
              onPress={() => edit(true)}
            />
          ) : (
            <Text style={s.topic}>{topic}</Text>
          )}
          <View style={{ flex: 1 }} />
          {!!marks.length && (
            <Tool
              icon="trash-outline"
              label={t("Clear my highlights", "Verwyder my merke")}
              onPress={() => toggle(null)}
            />
          )}
          <Tool
            icon="pencil-outline"
            label={t("Highlight", "Merk")}
            caption
            active={highlight}
            onPress={() => setHighlight(!highlight)}
          />
        </View>
        {highlight && (
          <Text style={s.tip}>
            {t(
              "Tap numbers and maths words. Tap again to unmark.",
              "Tik op getalle en wiskundewoorde. Tik weer om die merk weg te vat.",
            )}
          </Text>
        )}
        {question}
        {!!shown?.say && (
          <Text style={s.say} accessibilityLiveRegion="polite">
            {shown.say}
          </Text>
        )}
        {!!shown?.more && (
          <View style={s.bar}>
            <Tool label={board.words.next} caption onPress={() => setNext(next + 1)} />
          </View>
        )}
      </View>
      {editing && (
        <Editor
          {...{ state, write, maths, t, buddy, lang }}
          close={() => edit(false)}
          prompt={question}
        />
      )}
    </View>
  );
}
const s = StyleSheet.create({
  slim: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 8,
    minHeight: 84,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#A86B35",
    borderBottomWidth: 5,
    borderBottomColor: "#6E4220",
  },
  // The seat spans the strip's full inner height and clips at the darker front edge, so the
  // mascot sits behind the ledge instead of floating inside the strip.
  slimSeat: { width: SLIM_BUDDY, alignSelf: "stretch", marginVertical: -8, overflow: "hidden" },
  slimBuddy: { position: "absolute", left: 0, width: SLIM_BUDDY, height: SLIM_BUDDY },
  slimBoard: {
    flex: 1,
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#1F4A3B",
    borderWidth: 4,
    borderColor: "#D7A25E",
  },
  scene: { aspectRatio: 1.5, alignSelf: "center", overflow: "hidden" },
  art: { position: "absolute", width: "100%", height: "100%" },
  behindDesk: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: "11.3%",
    overflow: "hidden",
  },
  buddy: { position: "absolute", left: "-3%", width: "38%", aspectRatio: 1 },
  board: {
    position: "absolute",
    left: "34%",
    top: "28%",
    width: "62%",
    height: "53%",
    alignItems: "center",
    justifyContent: "center",
    padding: 5,
  },
  chalk: {
    fontFamily: "PatrickHand",
    color: "#fffdf4",
    fontSize: 29,
    textAlign: "center",
    textShadowColor: "#ffffff44",
    textShadowRadius: 1,
  },
  bar: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", paddingHorizontal: 4 },
  tool: {
    minWidth: 48,
    minHeight: 48,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 14,
  },
  toolLabel: { fontFamily: "NunitoSans_700Bold", fontSize: 15, color: teal },
  topic: { fontFamily: "NunitoSans_700Bold", fontSize: 15, color: teal, flexShrink: 1 },
  active: { backgroundColor: "#ffed97" },
  prompt: { fontFamily: "NunitoSans_700Bold", fontSize: 21, lineHeight: 27, color: ink },
  yellow: { backgroundColor: "#ffe777" },
  focusWord: { textDecorationLine: "underline", textDecorationColor: "#AD6400" },
  holdWord: {
    backgroundColor: "#EFEAFF",
    textDecorationLine: "underline",
    textDecorationStyle: "dashed",
    textDecorationColor: "#70529A",
  },
  guided: {
    backgroundColor: "#b5eee0",
    textDecorationLine: "underline",
    textDecorationColor: teal,
  },
  say: { fontFamily: "NunitoSans_700Bold", color: teal, fontSize: 17, lineHeight: 23, marginTop: 8 },
  tip: { fontFamily: "NunitoSans_400Regular", color: teal, fontSize: 15, marginBottom: 6 },
  page: { flex: 1, backgroundColor: "#fffaf1" },
  editor: { flexGrow: 1, alignSelf: "center", width: "100%", maxWidth: 620 },
  slate: {
    height: 160,
    backgroundColor: "#103f36",
    borderColor: "#b6793c",
    borderWidth: 5,
    padding: 8,
    borderRadius: 12,
    marginHorizontal: 10,
  },
  pad: {
    marginTop: "auto",
    backgroundColor: "#e7e9e7",
    paddingHorizontal: 8,
    paddingBottom: 8,
    gap: 5,
  },
  row: { flexDirection: "row", gap: 6 },
  key: {
    flex: 1,
    backgroundColor: "white",
    minHeight: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  digit: { fontFamily: "NunitoSans_700Bold", fontSize: 23, color: ink },
});
// The one look with the intelligent home on (Soft Mint): the page, the keys and the words round the
// desk. The classroom, the chalkboard, the slate and the meaning of every highlight stay the same.
const mint = {
  ...s,
  ...StyleSheet.create({
    bar: { ...s.bar, paddingHorizontal: 0, paddingVertical: 2 },
    tool: { ...s.tool, borderRadius: 10 },
    toolLabel: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 16, color: INK },
    topic: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 16, color: INK, flexShrink: 1 },
    prompt: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 21, lineHeight: 29, color: TEXT },
    say: { fontFamily: "NunitoSans_700Bold", color: TEXT, fontSize: 17, lineHeight: 24, marginTop: 8 },
    tip: { fontFamily: "NunitoSans_700Bold", color: INK, fontSize: 16, marginBottom: 6 },
    page: { flex: 1, backgroundColor: "#fff" },
    pad: { ...s.pad, paddingTop: 6, backgroundColor: MINT.mint1 },
    key: {
      ...s.key,
      minHeight: 52,
      borderWidth: 1.5,
      borderColor: MINT.edge,
    },
    digit: { fontFamily: "NunitoSans_800ExtraBold", fontSize: 23, color: INK },
  }),
};
const useStyles = () => (useSketch() ? mint : s);
