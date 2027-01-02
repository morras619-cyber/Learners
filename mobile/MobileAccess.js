import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { GoldButton } from "./PremiumUI";
import React, { useState, useRef, useEffect, useEffectEvent, useMemo } from "react";
import { View, Text, TextInput, ScrollView, Image, StyleSheet } from "react-native";
import PageScene from "./PageScene";
import * as SecureStore from "expo-secure-store";
import LiveLearner from "./LiveLearner";
import { LiveConnection } from "./liveConnection";
import { BrandHero } from "./BrandLogo";
import { buddies } from "./mascotAssets";
import SketchAccess, { QuietStart } from "./SketchAccess";
const { studyInCalendar, intelligentHome } = require("./model.cjs");
const { pinMessage } = require("./pinWords.cjs");
const { createMobileApi } = require("./mobileApi.cjs");
const { createDeviceStorage } = require("./deviceStorage.cjs");
const { connectionDiagnostic } = require("./connectionDiagnostic.cjs");
const { createHintStorage } = require("./hintStorage.cjs");
const storage = createDeviceStorage(SecureStore);
const hints = createHintStorage(SecureStore);
/** Nothing of one child stays on the phone for the next. Never a reason not to sign out. */
const forgetHints = () => hints.clear().catch(() => {});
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
    [error, E] = useState(""),
    // The server has answered at least once since the app opened: only then is its look known.
    [answered, A] = useState(false),
    // The language "Who is learning?" goes back to after one child's PIN page.
    [pickerLang, setPickerLang] = useState(false);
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
      if (active.current)
        E(
          e.message === "network_error" ||
            e.message === "timeout" ||
            e.message === "invalid_response" ||
            e.message === "unexpected_redirect" ||
            e.message === "request_failed"
            ? connectionDiagnostic(e)
            : e.message,
        );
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
    await forgetHints();
    await storage.clear();
    S("link");
  };
  const refreshChildren = async (api) => {
    try {
      const list = await api.children(device.current);
      if (active.current) {
        studyInCalendar(list.studyInCalendar === true);
        A(true);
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
  /**
   * "This session has ended", from any screen. Each screen keeps the function of the child it was
   * opened for, so a late reply after that child signed out never signs out the next one.
   */
  const expire = () => {
    if (!sessionToken || session.current !== sessionToken) return;
    session.current = null;
    setSessionToken(null);
    F(null);
    P("");
    if (intelligentHome()) L(pickerLang);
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
        if (e.message === "unauthorized") {
          // The linking page speaks the picker's language again, not this child's.
          if (intelligentHome()) L(pickerLang);
          await resetDevice();
        }
        if (e.message === "wrong_pin" && Number.isInteger(e.triesLeft))
          throw Error("wrong_pin:" + e.triesLeft, { cause: e });
        if (e.message === "locked" && Number.isInteger(e.waitMinutes))
          throw Error("locked:" + e.waitMinutes, { cause: e });
        throw e;
      } finally {
        P("");
      }
      try {
        const p = await api.profile(r.sessionToken);
        if (!active.current) return;
        studyInCalendar(p.studyInCalendar === true);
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
      if (intelligentHome()) L(pickerLang);
      S("restore");
      await forgetHints();
      try {
        if (token) await api.logout(token);
      } catch (e) {
        if (e.message !== "unauthorized") E(e.message);
      }
      await refreshChildren(api);
    });
  const messages = {
    bad_code: t("Invalid or expired code.", "Dié kode is verkeerd of werk nie meer nie."),
    busy: t("Try again later.", "Probeer later weer."),
  };
  if (stage === "profile" && profile && sessionToken) {
    return (
      <LiveConnection
        value={{
          api,
          token: sessionToken,
          profile,
          buddy: buddies[profile.avatarKey] || buddies.lion,
          onExpired: expire,
        }}
      >
        <LiveLearner
          api={api}
          token={sessionToken}
          profile={profile}
          buddy={buddies[profile.avatarKey] || buddies.lion}
          onExpired={expire}
          onLogout={logout}
          busy={busy}
        />
      </LiveConnection>
    );
  }
  const problem =
    error &&
    (messages[error] ||
      pinMessage(error, t(0, 1)) ||
      (process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1" &&
      /^(Network request failed|The preview server|Preview access refused|Preview API not found|Preview server|The server did not return|Connection could not be verified)/.test(
        error,
      )
        ? error
        : null) ||
      t("Could not connect. Please try again.", "Ons kon nie koppel nie. Probeer weer."));
  const choose = (c) => {
    H(c);
    P("");
    E("");
    setPickerLang(lang);
    // The child's own language, as on the website's PIN page.
    if (intelligentHome()) L(c.language === "af");
    S("pin");
  };
  const toChildren = () => {
    if (intelligentHome()) L(pickerLang);
    P("");
    S("children");
  };
  // Nothing is stored about the look, so until the server answers the page is plain paper.
  if (api && stage === "restore" && (!answered || intelligentHome()))
    return <QuietStart {...{ lang, busy, problem, onClose }} onRetry={restore} />;
  // The one learner look while the server's intelligent home is on; the same steps and words.
  if (intelligentHome())
    return (
      <SketchAccess
        {...{ lang, stage, children, child, code, pin, busy, problem }}
        connected={!!api}
        onLang={() => L(!lang)}
        onCode={C}
        onPin={P}
        onLink={link}
        onChoose={choose}
        onSignIn={login}
        onBack={toChildren}
        onClose={onClose}
      />
    );
  return (
    <PageScene source={require("./assets/adventure/landscape.webp")}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        <View style={s.top}>
          <ActionButton label={lang ? "AF" : "EN"} onPress={() => L(!lang)} disabled={busy} />
        </View>
        <View style={s.accountGroup}>
          <BrandHero />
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
                label={t("Retry connection", "Probeer weer om te koppel")}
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
                  <Pressable key={c.id} disabled={busy} onPress={() => choose(c)} style={s.child}>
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
                  variant="teal"
                  label={t("Back", "Terug")}
                  onPress={toChildren}
                  disabled={busy}
                />
              </>
            ) : null}
            {problem && (
              <Text accessibilityRole="alert" style={s.body}>
                {problem}
              </Text>
            )}
            {onClose && stage !== "profile" && stage !== "pin" && (
              <ActionButton
                variant="teal"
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
        </View>
      </ScrollView>
    </PageScene>
  );
}
function ActionButton({ label, onPress, disabled, variant = "gold" }) {
  return (
    <GoldButton onPress={onPress} disabled={disabled} variant={variant} useGraphic={false}>
      <Text style={[s.label, variant === "teal" && { color: "#FFF7E6" }]}>{label}</Text>
    </GoldButton>
  );
}
const s = StyleSheet.create({
  content: { flexGrow: 1, padding: 18, width: "100%", maxWidth: 680, alignSelf: "center" },
  accountGroup: { flexGrow: 1, justifyContent: "center", gap: 0, paddingVertical: 8 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end" },
  logo: { width: 58, height: 64, resizeMode: "contain" },
  card: { backgroundColor: "#FFF7E6", padding: 20, borderRadius: 24, gap: 16 },
  title: { fontSize: 25, color: WRAGGIES.ink, fontFamily: DISPLAY_BOLD },
  body: { fontSize: 16, color: "#526D67" },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: WRAGGIES.teal,
    padding: 15,
    borderRadius: 12,
    fontSize: 20,
    color: WRAGGIES.ink,
  },
  button: {
    backgroundColor: WRAGGIES.gold,
    borderColor: WRAGGIES.teal,
    borderWidth: 1,
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  label: { color: WRAGGIES.ink, fontSize: 16, fontFamily: DISPLAY_SEMIBOLD },
  child: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "white",
    padding: 10,
    borderRadius: 14,
  },
});
