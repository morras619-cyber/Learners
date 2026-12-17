import { usePageLayout } from "./PageScene";
import React, { useEffect, useMemo, useState } from "react";
import { AppState, BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { WRAGGIES } from "./brandTheme";
const payload = require("./pizzaShopPreviewPayload.json");
const PREVIEW = "WRAGGIES_PIZZA_PREVIEW_ONLY";

export default function PizzaShopPreview({ onClose }) {
  const [error, setError] = useState(false);
  const [active, setActive] = useState(AppState.currentState === "active");
  const source = useMemo(() => ({ html: payload.html || "" }), []);
  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    const state = AppState.addEventListener("change", (next) => setActive(next === "active"));
    return () => {
      back.remove();
      state.remove();
    };
  }, [onClose]);
  const { split } = usePageLayout();
  const prepared = typeof payload.html === "string" && payload.html.length > 1000;
  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom", "left", "right"]}>
      <View style={split && { flexDirection: "row", alignItems: "center" }}>
        <View style={s.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back / Terug"
            onPress={onClose}
            style={s.back}
          >
            <Text style={s.backText}>‹ Back / Terug</Text>
          </Pressable>
          <Text style={s.title}>Pizza Shop</Text>
        </View>
        <Text testID={PREVIEW} style={[s.notice, split && { flex: 1 }]}>
          PLAYTEST / SPEELTOETS · No learner rewards / Geen leerderbelonings
        </Text>
      </View>
      {!prepared || error ? (
        <View style={s.message}>
          <Text style={s.body}>
            {error
              ? "Game could not load. Return and retry."
              : "Preview assets not prepared. Run the preview build setup."}
          </Text>
        </View>
      ) : !active ? (
        <View style={s.message}>
          <Text style={s.body}>Preview paused / Voorskou onderbreek. Game may restart.</Text>
        </View>
      ) : (
        <WebView
          style={s.web}
          source={source}
          originWhitelist={["*"]}
          onShouldStartLoadWithRequest={(request) => request.url === "about:blank"}
          javaScriptEnabled
          domStorageEnabled
          incognito
          cacheEnabled={false}
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled={false}
          allowFileAccess={false}
          allowFileAccessFromFileURLs={false}
          allowUniversalAccessFromFileURLs={false}
          mixedContentMode="never"
          javaScriptCanOpenWindowsAutomatically={false}
          setSupportMultipleWindows={false}
          allowsLinkPreview={false}
          onError={() => setError(true)}
          onHttpError={() => setError(true)}
          onContentProcessDidTerminate={() => setError(true)}
        />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFF7E6" },
  header: { flexDirection: "row", alignItems: "center", gap: 12, padding: 8 },
  back: {
    minHeight: 44,
    justifyContent: "center",
    backgroundColor: "#ffe3a9",
    padding: 10,
    borderRadius: 12,
  },
  backText: { color: WRAGGIES.teal, fontFamily: "NunitoSans_800ExtraBold" },
  title: {
    flexShrink: 1,
    color: WRAGGIES.teal,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 20,
  },
  notice: {
    backgroundColor: "#FFF7E6",
    color: WRAGGIES.ink,
    textAlign: "center",
    padding: 5,
    fontSize: 11,
    fontFamily: "NunitoSans_700Bold",
  },
  web: { flex: 1, backgroundColor: "#FFF7E6" },
  message: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#FFF7E6" },
  body: { color: WRAGGIES.ink, fontFamily: "NunitoSans_700Bold", textAlign: "center" },
});
