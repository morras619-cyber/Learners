import { usePageLayout } from "./PageScene";
import React, { useReducer, useRef, useState } from "react";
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
import { WRAGGIES } from "./brandTheme";

const { tokens, clues, move } = require("./practiceDesk.cjs");
const scene = require("./assets/practice-desk/classroom.webp");
const { teal, ink } = WRAGGIES;

function Tool({ icon, label, onPress, active, disabled, caption = false }) {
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

function MarkedQuestion({ prompt, hint, maths, marks = [], toggle }) {
  const parts = tokens(prompt);
  const focus = clues(parts, hint, maths);
  return (
    <Text style={s.prompt} accessibilityRole="header">
      {parts.map((part, i) => {
        if (!part.trim()) return part;
        const marked = marks.includes(i);
        return (
          <Text
            key={i}
            suppressHighlighting
            onPress={toggle ? () => toggle(i) : undefined}
            style={[focus.has(i) && s.guided, marked && s.yellow]}
          >
            {part}
          </Text>
        );
      })}
    </Text>
  );
}

function Scene({ buddy, value, open, t, width }) {
  const size = Math.min(width, 550);
  return (
    <View style={[s.scene, { width: "100%", maxWidth: size }]}>
      <Image source={scene} resizeMode="stretch" style={s.art} accessible={false} />
      {buddy && <BuddyPortrait buddy={buddy} style={s.buddy} />}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Open chalkboard", "Maak skryfbord oop")}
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
          {value || t("Tap to work it out", "Tik om dit uit te werk")}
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
              label={t("Clear board", "Vee bord skoon")}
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
export default function PracticeDesk({
  buddy,
  lang,
  prompt,
  maths,
  hint,
  topic,
  compact,
  disabled,
}) {
  const t = (en, af) => (lang ? af : en);
  const { width } = useWindowDimensions();
  const layout = usePageLayout();
  const split = layout.split && !compact;
  const [state, write] = useReducer(move, { value: "", history: [] });
  const [editing, edit] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const [marks, setMarks] = useState([]);
  const toggle = (i) =>
    setMarks((old) => (old.includes(i) ? old.filter((v) => v !== i) : [...old, i]));
  const question = (
    <MarkedQuestion
      {...{ prompt, maths, hint, marks }}
      toggle={highlight && !disabled ? toggle : undefined}
    />
  );
  return (
    <View style={split && { flexDirection: "row", gap: 14, alignItems: "center" }}>
      {!compact && (
        <View style={split ? { width: "43%" } : { marginHorizontal: -18 }}>
          <Scene
            width={split ? Math.min(1100, layout.usable) * 0.43 : width}
            buddy={buddy}
            value={state.value}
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
              onPress={() => setMarks([])}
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
              "Tap a word or number to mark it. Tap again to unmark.",
              "Tik ’n woord of getal om dit te merk. Tik weer om die merk te verwyder.",
            )}
          </Text>
        )}
        {question}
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
  scene: { aspectRatio: 1.5, alignSelf: "center", overflow: "hidden" },
  art: { position: "absolute", width: "100%", height: "100%" },
  buddy: { position: "absolute", bottom: "10.5%", left: "-3%", width: "38%", aspectRatio: 1 },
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
  guided: {
    backgroundColor: "#b5eee0",
    textDecorationLine: "underline",
    textDecorationColor: teal,
  },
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
