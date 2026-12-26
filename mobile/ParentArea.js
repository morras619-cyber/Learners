/**
 * The parent area on the phone (LE8.01, LE8.25, LE8.33): the screens a parent reads, one stack of
 * them, in English or Afrikaans.
 *
 * THERE IS NO WAY IN FOR A REAL PARENT YET, on purpose: how a parent signs in on the phone waits
 * for the founder and a security review (D2, open question 430). It takes its replies from
 * `source.load(name, choices)`, and today the only source is the made-up family of a preview build
 * (ParentAreaPreview.js). It holds no token, stores nothing, and never sees a child's session.
 */
import React, { useCallback, useEffect, useState } from "react";
import {
  BackHandler,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WRAGGIES } from "./brandTheme";
import { Card, Go, Parent, T } from "./ParentParts";
import * as Screens from "./ParentScreens";
const { CHECKS, parentLayout } = require("./parentView.cjs");
const { WORDS } = require("./parentWords.cjs");

/** Each screen: what draws it, which reply it needs, and its title. */
const SCREENS = {
  home: { View: Screens.Home, reply: "home", title: (w) => w.own.title },
  progress: { View: Screens.Dashboard, reply: "progress", title: (w) => w.progress.title },
  details: { View: Screens.Details, reply: "progress", title: (w) => w.overview.detail },
  week: { View: Screens.Period, reply: "week", title: (w) => w.progress.weekTitle },
  month: { View: Screens.Period, reply: "month", title: (w) => w.period.month.title },
  lessons: { View: Screens.Lessons, reply: "lessons", title: (w) => w.own.help },
  tests: { View: Screens.Tests, reply: "tests", title: (w) => w.parent.tests.title },
  test: { View: Screens.TestReport, reply: "test", title: (w) => w.parent.report.title },
  ready: { View: Screens.Ready, reply: "ready", title: (w) => w.parent.ready.title },
  calendar: { View: Screens.Calendar, reply: "calendar", title: (w) => w.parent.calendar.title },
};

export default function ParentArea({ source, onClose, sample = false }) {
  const [lang, setLang] = useState(0);
  const [stack, setStack] = useState([{ name: "home", params: {} }]);
  const [tries, setTries] = useState(0);
  const [loaded, setLoaded] = useState({ key: "", data: null, failed: false });
  const { width, fontScale } = useWindowDimensions();
  const layout = parentLayout(width, fontScale);
  const w = WORDS[lang];
  const here = stack[stack.length - 1];
  const screen = SCREENS[here.name];
  const asked = JSON.stringify([screen.reply, { ...here.params, language: lang ? "af" : "en" }]);
  const key = `${tries}:${asked}`;

  useEffect(() => {
    let live = true;
    const [reply, params] = JSON.parse(asked);
    source
      .load(reply, params)
      .then((data) => live && setLoaded({ key, data: CHECKS[reply](data), failed: false }))
      .catch(() => live && setLoaded({ key, data: null, failed: true }));
    return () => {
      live = false;
    };
  }, [source, asked, key]);

  const back = useCallback(
    () => (stack.length > 1 ? setStack(stack.slice(0, -1)) : onClose()),
    [stack, onClose],
  );
  // Android's own back button does the same as the one on the screen.
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => listener.remove();
  }, [back]);

  const route = (name, params = {}) => ({ name, params });
  const nav = {
    lang,
    w,
    wide: layout.wide,
    /** Another screen; `instead` takes this one's place, so "back" does not collect them. */
    open: (name, params, instead = false) =>
      setStack([...(instead ? stack.slice(0, -1) : stack), route(name, params)]),
    /** The same screen with another choice (a subject, a period, a week). */
    change: (params) => setStack([...stack.slice(0, -1), route(here.name, params)]),
  };
  const ready = loaded.key === key;
  const data = ready ? loaded.data : null;
  const page = [
    st.page,
    { paddingHorizontal: layout.padding, paddingTop: layout.padding, maxWidth: layout.maxWidth },
  ];
  return (
    <Parent.Provider value={nav}>
      <SafeAreaView style={st.safe}>
        <StatusBar barStyle="light-content" backgroundColor={WRAGGIES.teal} />
        <View style={st.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={stack.length > 1 ? w.own.back : w.own.close}
            onPress={back}
            style={st.headerButton}
          >
            <Text style={st.headerSign}>{stack.length > 1 ? "‹" : "×"}</Text>
          </Pressable>
          <T kind="h2" style={st.title}>
            {screen.title(w)}
          </T>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={w.own.otherLanguage}
            onPress={() => setLang(1 - lang)}
            style={st.headerButton}
          >
            <Text style={st.language}>{lang ? "AF" : "EN"} ⇄</Text>
          </Pressable>
        </View>
        {/* A new screen starts at its top. */}
        <ScrollView
          key={`${stack.length}:${here.name}`}
          style={st.scroll}
          contentContainerStyle={page}
        >
          {sample && <T style={st.banner}>{w.own.sample}</T>}
          {data?.showsDraft && <T style={st.banner}>{w.own.prototype}</T>}
          {w.box.wordingNote && <T style={st.note}>{w.box.wordingNote}</T>}
          {!ready ? (
            <T accessibilityLiveRegion="polite">{w.own.loading}</T>
          ) : data ? (
            <screen.View d={data} />
          ) : (
            <Card>
              <T accessibilityLiveRegion="polite">{w.own.failed}</T>
              <Go label={w.own.retry} onPress={() => setTries(tries + 1)} />
            </Card>
          )}
        </ScrollView>
      </SafeAreaView>
    </Parent.Provider>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WRAGGIES.teal },
  header: { flexDirection: "row", alignItems: "center", gap: 6, padding: 6 },
  headerButton: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  headerSign: { color: "#FFFFFF", fontSize: 32, lineHeight: 36 },
  language: { color: "#FFFFFF", fontFamily: "NunitoSans_700Bold", fontSize: 16 },
  title: { flex: 1, color: "#FFFFFF" },
  page: {
    width: "100%",
    alignSelf: "center",
    flexGrow: 1,
    gap: 14,
    paddingBottom: 32,
  },
  scroll: { flex: 1, backgroundColor: "#EFF4F3" },
  banner: {
    backgroundColor: "#FEF3C7",
    color: "#451A03",
    fontFamily: "NunitoSans_700Bold",
    fontSize: 13,
    lineHeight: 18,
    padding: 4,
    textAlign: "center",
    borderRadius: 8,
  },
  note: { backgroundColor: "#FFFBEB", fontSize: 14, padding: 8, borderRadius: 8 },
});
