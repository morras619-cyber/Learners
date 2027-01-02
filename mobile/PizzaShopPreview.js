import { usePageLayout } from "./PageScene";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { WRAGGIES } from "./brandTheme";
const payload = require("./pizzaShopPreviewPayload.json");
const { bridgeRequest, bridgeReply } = require("./pizzaBridge.cjs");
const PREVIEW = "WRAGGIES_PIZZA_PREVIEW_ONLY";
/** Whether this build of the app really holds the game (scripts/prepare-pizza-preview.py). */
export const gameReady = typeof payload.html === "string" && payload.html.length > 1000;

// The connected Pizza Shop. The game asks; this screen checks each message, adds the child's
// sign-in and calls the server, which chooses the orders, marks answers and gives stars.
export default function PizzaShopPreview({ api, token, topicId, onClose, onCheck, onPractice, onExpired }) {
  const web = useRef(null);
  const onMessage = useCallback(
    async (event) => {
      const request = bridgeRequest(event.nativeEvent.data, topicId);
      if (!request) return;
      if (request.open === "check") return onCheck?.(request.sessionId);
      if (request.open === "practice") return onPractice?.(request.topicId);
      const reply =
        api && token ? await api.pizza(token, request.body) : { status: 401, body: { error: "unauthorized" } };
      if (reply.status === 401 && token) onExpired?.();
      web.current?.injectJavaScript(bridgeReply(request.id, reply.status, reply.body));
    },
    [api, token, topicId, onCheck, onPractice, onExpired],
  );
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
          PLAYTEST / SPEELTOETS · Prototype - content not yet teacher-reviewed
        </Text>
      </View>
      {!gameReady || error ? (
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
          ref={web}
          style={s.web}
          onMessage={onMessage}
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
