/**
 * A parent signs in on the phone (#83): on the website, in the phone's own browser, which then shows
 * a code to type here (src/lib/parent-phone.ts). Preview build only, and the server refuses unless
 * MOBILE_PARENT_AREA is on.
 *
 * The secret and the token live in memory only: nothing is stored. When the app goes to the
 * background with the parent area open, it closes at once, so a child who picks the phone up never
 * finds it. While the parent is away in the browser to fetch the code, this screen waits.
 */
import React, { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { AppState, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WRAGGIES } from "./brandTheme";
import ParentArea from "./ParentArea";
import { Card, Go, Parent, T } from "./ParentParts";
const { createParentApi } = require("./parentApi.cjs");
const { WORDS } = require("./parentWords.cjs");
const { SIGN_IN_WORDS } = require("./parentSignInWords.cjs");

export default function ParentSignIn({ base, fetcher, onClose }) {
  const api = useMemo(() => createParentApi(base, fetcher), [base, fetcher]);
  const [lang, setLang] = useState(0);
  const [waiting, setWaiting] = useState(null);
  const [code, setCode] = useState("");
  const [signedIn, setSignedIn] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(false);
  /** Did the parent leave the app while the code was being checked? */
  const left = useRef(false);
  const w = SIGN_IN_WORDS[lang];

  const run = async (fn) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      if (e.message === "not_found") {
        setWaiting(null);
        setCode("");
      }
      setError(w.errors[e.message] ? e.message : "other");
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  const open = () =>
    run(async () => {
      const started = await api.start();
      const page = api.page(started);
      setCode("");
      setWaiting(started);
      await Linking.openURL(page);
    });
  const enter = () =>
    run(async () => {
      left.current = false;
      const r = await api.finish(waiting, code);
      setWaiting(null);
      setCode("");
      if (left.current) {
        // It must not open by itself for whoever picks the phone up.
        api.end(r.parentToken).catch(() => {});
        return setError("ended");
      }
      setSignedIn({ token: r.parentToken, seconds: r.seconds });
    });
  /** Closes the area here first, whatever the server says, and then tells the server. */
  const end = (why = "") => {
    const token = signedIn?.token;
    setSignedIn(null);
    setError(why);
    if (token) api.end(token).catch(() => {});
  };

  const away = useEffectEvent((state) => {
    if (state !== "background") return;
    left.current = true;
    if (signedIn) end("ended");
  });
  useEffect(() => {
    const watch = AppState.addEventListener("change", (state) => away(state));
    return () => watch.remove();
  }, []);
  // The server ends it at the same time; this takes the pages off the screen too.
  const over = useEffectEvent(() => end("ended"));
  useEffect(() => {
    if (!signedIn) return;
    const timer = setTimeout(() => over(), signedIn.seconds * 1000);
    return () => clearTimeout(timer);
  }, [signedIn]);
  const token = signedIn?.token;
  const source = useMemo(
    () =>
      token &&
      api.source(token, () => {
        setSignedIn((now) => (now?.token === token ? null : now));
        setError("ended");
      }),
    [api, token],
  );

  if (source)
    return (
      <ParentArea
        source={source}
        onClose={() => {
          end();
          onClose();
        }}
      />
    );
  return (
    <Parent.Provider value={{ lang, w: WORDS[lang] }}>
    <SafeAreaView style={st.safe}>
      <View style={st.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={w.close} onPress={onClose} style={st.button}>
          <Text style={st.sign}>×</Text>
        </Pressable>
        <T kind="h2" style={st.title}>
          {w.title}
        </T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={w.otherLanguage}
          onPress={() => setLang(1 - lang)}
          style={st.button}
        >
          <Text style={st.sign}>{lang ? "AF" : "EN"} ⇄</Text>
        </Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={st.page}>
        <Card>
          <T>{w.how}</T>
          {waiting ? (
            <>
              <T kind="strong">{w.code}</T>
              <TextInput
                style={st.input}
                value={code}
                onChangeText={(v) => setCode(v.replace(/\D/g, ""))}
                keyboardType="number-pad"
                autoComplete="off"
                maxLength={6}
                accessibilityLabel={w.code}
              />
              {code.length === 6 && !busy && <Go label={w.enter} onPress={enter} />}
              <Go label={w.again} plain onPress={open} />
            </>
          ) : (
            !busy && <Go label={w.open} onPress={open} />
          )}
          {!!error && (
            <T accessibilityRole="alert">{error === "ended" ? w.ended : w.errors[error]}</T>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
    </Parent.Provider>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WRAGGIES.teal },
  header: { flexDirection: "row", alignItems: "center", gap: 8, padding: 8 },
  button: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  sign: { color: "#FFF7E6", fontSize: 20 },
  title: { flex: 1, color: "#FFF7E6" },
  page: { flexGrow: 1, backgroundColor: "#FFF7E6", padding: 16 },
  input: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: WRAGGIES.teal,
    borderRadius: 12,
    backgroundColor: "white",
    padding: 14,
    fontSize: 24,
    letterSpacing: 6,
    color: WRAGGIES.ink,
  },
});
