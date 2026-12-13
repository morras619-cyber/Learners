import React, { useState, useRef, useEffect, useEffectEvent, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Image,
  ImageBackground,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import LiveLearningCentre from "./LiveLearningCentre";
import { buddies } from "./mascotAssets";
const { createMobileApi } = require("./mobileApi.cjs");
const { createDeviceStorage } = require("./deviceStorage.cjs");
const storage = createDeviceStorage(SecureStore);
export default function MobileAccess({
  onClose,
  base = process.env.EXPO_PUBLIC_LEARNERS_API_URL,
  fetcher = fetch,
}) {
  const [lang, L] = useState(false),
    [stage, S] = useState("restore"),
    [code, C] = useState(""),
    [pin, P] = useState(""),
    [children, K] = useState([]),
    [child, H] = useState(null),
    [profile, F] = useState(null),
    [busy, B] = useState(false),
    [error, E] = useState("");
  // The session token lives only in memory: the ref is for the async handlers, and this copy is
  // what the screen renders from (React does not re-render when a ref changes).
  const [sessionToken, setSessionToken] = useState(null);
  const device = useRef(null),
    session = useRef(null),
    active = useRef(true),
    running = useRef(false);
  const api = useMemo(() => {
    try {
      return base ? createMobileApi(base, fetcher) : null;
    } catch {
      return null;
    }
  }, [base, fetcher]);
  const t = (a, b) => (lang ? b : a);
  const run = async (fn) => {
    if (running.current || !api) return;
    running.current = true;
    B(true);
    E("");
    try {
      await fn(api);
    } catch (e) {
      if (active.current) E(e.message);
    } finally {
      running.current = false;
      if (active.current) B(false);
    }
  };
  const resetDevice = async () => {
    device.current = null;
    session.current = null;
    setSessionToken(null);
    F(null);
    K([]);
    H(null);
    P("");
    S("restore");
    await storage.clear();
    S("link");
  };
  const refreshChildren = async (api) => {
    try {
      const list = await api.children(device.current);
      if (active.current) {
        K(list.children);
        S("children");
      }
    } catch (e) {
      if (e.message === "unauthorized") {
        await resetDevice();
        throw e;
      }
      throw e;
    }
  };
  const restore = () =>
    run(async (api) => {
      S("restore");
      device.current = await storage.load(base);
      if (!device.current) {
        S("link");
        return;
      }
      await refreshChildren(api);
    });
  const restoreOnStart = useEffectEvent(() => restore());
  useEffect(() => {
    active.current = true;
    if (api) restoreOnStart();
    return () => {
      active.current = false;
      device.current = null;
      session.current = null;
    };
  }, [api]);
  const expire = () => {
    session.current = null;
    setSessionToken(null);
    F(null);
    P("");
    S("restore");
    run(refreshChildren);
  };
  const link = () =>
    run(async (api) => {
      const r = await api.link(code);
      C("");
      S("restore");
      device.current = r.deviceToken;
      try {
        await storage.save(base, r.deviceToken);
      } catch {
        device.current = null;
        throw Error("storage_failed");
      }
      await refreshChildren(api);
    });
  const login = () =>
    run(async (api) => {
      let r;
      try {
        r = await api.login(device.current, child.id, pin);
      } catch (e) {
        if (e.message === "unauthorized") await resetDevice();
        if (e.message === "wrong_pin" && Number.isInteger(e.triesLeft))
          throw Error("wrong_pin:" + e.triesLeft, { cause: e });
        throw e;
      } finally {
        P("");
      }
      try {
        const p = await api.profile(r.sessionToken);
        if (!active.current) return;
        session.current = r.sessionToken;
        setSessionToken(r.sessionToken);
        F(p.profile);
        L(p.profile.language === "af");
        S("profile");
      } catch (e) {
        try {
          await api.logout(r.sessionToken);
        } catch {
          // Best effort only: the session ends on the server anyway; the profile error below is
          // the one to report.
        }
        throw e;
      }
    });
  const logout = () =>
    run(async (api) => {
      const token = session.current;
      session.current = null;
      setSessionToken(null);
      F(null);
      P("");
      S("restore");
      try {
        if (token) await api.logout(token);
      } catch (e) {
        if (e.message !== "unauthorized") E(e.message);
      }
      await refreshChildren(api);
    });
  const messages = {
    bad_code: t("Invalid or expired code.", "Ongeldige of verstreke kode."),
    wrong_pin: t("Incorrect PIN.", "Verkeerde PIN."),
    locked: t("Profile temporarily locked.", "Profiel tydelik gesluit."),
    busy: t("Try again later.", "Probeer later weer."),
    device_busy: t("Try again later.", "Probeer later weer."),
  };
  return (
    <SafeAreaView style={s.safe}>
      <ImageBackground source={require("./assets/adventure/landscape.webp")} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
          <View style={s.top}>
            <Image source={buddies.lion} style={s.logo} />
            <Text style={s.brand}>Learners</Text>
            <ActionButton label={lang ? "AF" : "EN"} onPress={() => L(!lang)} disabled={busy} />
          </View>
          <View style={s.card}>
            <Text style={s.title}>{t("Connect your account", "Koppel jou rekening")}</Text>
            {!api ? (
              <Text style={s.body}>
                {t(
                  "The shared preview backend is not connected yet. No account details are collected.",
                  "Die gedeelde voorskoubediener is nog nie gekoppel nie. Geen rekeningbesonderhede word versamel nie.",
                )}
              </Text>
            ) : stage === "restore" ? (
              <ActionButton
                label={t("Retry connection", "Probeer weer koppel")}
                onPress={restore}
                disabled={busy}
              />
            ) : stage === "link" ? (
              <>
                <Text style={s.body}>
                  {t("Ask your parent for a linking code.", "Vra jou ouer vir ’n koppelkode.")}
                </Text>
                <TextInput
                  style={s.input}
                  value={code}
                  onChangeText={C}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={40}
                  accessibilityLabel={t("Linking code", "Koppelkode")}
                />
                <ActionButton
                  label={t("Connect", "Koppel")}
                  onPress={link}
                  disabled={busy || !code.trim()}
                />
              </>
            ) : stage === "children" ? (
              <>
                <Text style={s.body}>{t("Who is learning?", "Wie leer?")}</Text>
                {children.map((c) => (
                  <Pressable
                    key={c.id}
                    disabled={busy}
                    onPress={() => {
                      H(c);
                      P("");
                      E("");
                      S("pin");
                    }}
                    style={s.child}
                  >
                    <Image source={buddies[c.avatarKey] || buddies.lion} style={s.logo} />
                    <Text style={s.label}>{c.nickname}</Text>
                  </Pressable>
                ))}
              </>
            ) : stage === "pin" ? (
              <>
                <Text style={s.body}>{child.nickname}</Text>
                <TextInput
                  style={s.input}
                  value={pin}
                  onChangeText={P}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  accessibilityLabel="PIN"
                />
                <ActionButton
                  label={t("Sign in", "Meld aan")}
                  onPress={login}
                  disabled={busy || !/^\d{4}$/.test(pin)}
                />
                <ActionButton
                  label={t("Back", "Terug")}
                  onPress={() => {
                    P("");
                    S("children");
                  }}
                  disabled={busy}
                />
              </>
            ) : (
              <>
                <Image source={buddies[profile.avatarKey] || buddies.lion} style={s.buddy} />
                <Text style={s.title}>{profile.nickname}</Text>
                <Text style={s.body}>
                  {t("Grade", "Graad")} {profile.gradeNumber}
                </Text>
                <LiveLearningCentre
                  api={api}
                  token={sessionToken}
                  profile={profile}
                  buddy={buddies[profile.avatarKey] || buddies.lion}
                  onExpired={expire}
                />
                <ActionButton label={t("Sign out", "Meld af")} onPress={logout} disabled={busy} />
              </>
            )}
            {error && (
              <Text accessibilityRole="alert" style={s.body}>
                {messages[error] ||
                  (error.startsWith("wrong_pin:")
                    ? t(
                        "Incorrect PIN. Attempts remaining: ",
                        "Verkeerde PIN. Oorblywende pogings: ",
                      ) + error.split(":")[1]
                    : null) ||
                  t("Could not connect. Please try again.", "Kon nie koppel nie. Probeer weer.")}
              </Text>
            )}
            {onClose && stage !== "profile" && stage !== "pin" && (
              <ActionButton
                label={t("Connection settings", "Verbindinginstellings")}
                onPress={onClose}
                disabled={busy}
              />
            )}
            <Text style={s.body}>
              {t(
                "Preview only. The device connection is stored securely; your PIN is not saved.",
                "Slegs voorskou. Die toestelkoppeling word veilig gestoor; jou PIN word nie gestoor nie.",
              )}
            </Text>
          </View>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}
function ActionButton({ label, onPress, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[s.button, disabled && { opacity: 0.5 }]}
    >
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#105B56" },
  content: { padding: 18, gap: 24, width: "100%", maxWidth: 680, alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 58, height: 64, resizeMode: "contain" },
  brand: { flex: 1, color: "white", fontSize: 26, fontFamily: "NunitoSans_800ExtraBold" },
  card: { backgroundColor: "#FFF7E6", padding: 20, borderRadius: 24, gap: 16 },
  title: { fontSize: 25, color: "#193C38", fontFamily: "NunitoSans_800ExtraBold" },
  body: { fontSize: 16, color: "#526D67" },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#105B56",
    padding: 15,
    borderRadius: 12,
    fontSize: 20,
    color: "#193C38",
  },
  button: { backgroundColor: "#FFB84D", padding: 14, borderRadius: 14, alignItems: "center" },
  label: { color: "#193C38", fontSize: 16, fontFamily: "NunitoSans_800ExtraBold" },
  child: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "white",
    padding: 10,
    borderRadius: 14,
  },
  buddy: { width: 160, height: 180, resizeMode: "contain", alignSelf: "center" },
});
