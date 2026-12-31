import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useMemo, useState } from "react";
import { Text, TextInput, Pressable, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import MobileAccess from "./MobileAccess";
import ParentSignIn from "./ParentSignIn";
const { previewOrigin, previewFetch } = require("./previewTransport.cjs");
const { createMobileApi } = require("./mobileApi.cjs");
const { connectionDiagnostic } = require("./connectionDiagnostic.cjs");
const KEY = "learners.preview.connection.v1";
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
export default function PreviewConnection({ onClose, parents = false }) {
  const [config, C] = useState(null),
    [url, U] = useState(""),
    [key, K] = useState(""),
    [busy, B] = useState(true),
    [error, E] = useState("");
  useEffect(() => {
    let live = true;
    SecureStore.getItemAsync(KEY, options)
      .then((raw) => {
        if (!live || !raw) return;
        const v = JSON.parse(raw);
        const base = previewOrigin(v.base);
        previewFetch(base, v.key);
        C({ base, key: v.key });
        U(base);
      })
      .catch(() => {
        if (live) E("Could not restore the preview connection.");
      })
      .finally(() => {
        if (live) B(false);
      });
    return () => {
      live = false;
    };
  }, []);
  const fetcher = useMemo(() => (config ? previewFetch(config.base, config.key) : null), [config]);
  const save = async () => {
    if (busy) return;
    B(true);
    E("");
    try {
      const base = previewOrigin(url),
        secret = key.trim(),
        transport = previewFetch(base, secret);
      // An unauthenticated child endpoint must return the application's JSON 401.
      // No family token or linking code is sent during this check.
      let verified = false;
      try {
        await createMobileApi(base, transport).children(undefined);
      } catch (e) {
        verified = e.status === 401 && e.message === "unauthorized";
        if (!verified) throw e;
      }
      if (!verified) throw Error("not_verified");
      await SecureStore.setItemAsync(KEY, JSON.stringify({ base, key: secret }), options);
      K("");
      C({ base, key: secret });
    } catch (e) {
      E(connectionDiagnostic(e));
    } finally {
      B(false);
    }
  };
  const reset = async () => {
    B(true);
    E("");
    try {
      await SecureStore.deleteItemAsync(KEY, options);
      C(null);
      K("");
    } catch {
      E("Could not clear connection settings.");
    } finally {
      B(false);
    }
  };
  const button = (label, fn) => (
    <Pressable disabled={busy} accessibilityRole="button" onPress={fn} style={s.button}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  if (config && parents)
    return <ParentSignIn base={config.base} fetcher={fetcher} onClose={onClose} />;
  if (config) return <MobileAccess base={config.base} fetcher={fetcher} onClose={reset} />;
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.card}>
        <Text style={s.title}>Preview connection</Text>
        <Text style={s.label}>
          Synthetic test accounts only. Enter the integration preview address and bypass key on this
          phone.
        </Text>
        <TextInput
          style={s.input}
          accessibilityLabel="Preview address"
          value={url}
          onChangeText={U}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder="https://…vercel.app"
        />
        <TextInput
          style={s.input}
          accessibilityLabel="Preview bypass key"
          value={key}
          onChangeText={K}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          placeholder="Bypass key"
        />
        {button(busy ? "Checking…" : "Verify and connect", save)}
        {error && (
          <Text accessibilityRole="alert" style={s.label}>
            {error}
          </Text>
        )}
        {onClose && button("Back", onClose)}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7E6" },
  card: { padding: 24, gap: 16 },
  title: { fontSize: 26, color: WRAGGIES.teal, fontFamily: "NunitoSans_800ExtraBold" },
  label: { fontSize: 16, color: WRAGGIES.ink },
  input: {
    padding: 14,
    borderWidth: 1,
    borderColor: WRAGGIES.teal,
    borderRadius: 12,
    backgroundColor: "white",
  },
  button: { padding: 16, backgroundColor: WRAGGIES.gold, borderRadius: 14 },
});
