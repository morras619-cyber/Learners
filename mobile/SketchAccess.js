// "Who is learning?", the PIN and the linking code in the one learner look, as on the website
// (src/app/kids/page.tsx, [childId], link). Only how it looks: MobileAccess.js holds every step,
// the connection, the PIN rules and the words' meaning.
import React from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { buddies } from "./mascotAssets";
import {
  INK,
  INK_SOFT,
  InkButton,
  NoteGrid,
  PAPER,
  Paper,
  StickyNote,
  TEXT,
  Taped,
  DashedButton,
} from "./SketchParts";
const { MINT } = require("./softMint.cjs");
const { PIN } = require("./pinWords.cjs");
const logo = require("./assets/sketch/wraggies-logo.webp");

/** While the phone asks who may learn on it: quiet paper, and a way on when there is no connection. */
export function QuietStart({ lang, busy, problem, onRetry, onClose }) {
  const t = (en, af) => (lang ? af : en);
  return (
    <View style={s.quiet}>
      {busy || !problem ? (
        <ActivityIndicator color={INK} accessibilityLabel={t("Loading", "Laai")} />
      ) : (
        <View style={[s.sheet, { gap: 18 }]}>
          <Text accessibilityRole="alert" style={[s.body, { textAlign: "center" }]}>
            {problem}
          </Text>
          <View style={s.buttons}>
            <InkButton label={t("Retry connection", "Probeer weer om te koppel")} onPress={onRetry} />
            {onClose && (
              <InkButton
                other
                label={t("Connection settings", "Verbindinginstellings")}
                onPress={onClose}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}

export default function SketchAccess({
  lang,
  stage,
  children,
  child,
  code,
  pin,
  busy,
  problem,
  connected,
  onLang,
  onCode,
  onPin,
  onLink,
  onChoose,
  onSignIn,
  onBack,
  onClose,
}) {
  const t = (en, af) => (lang ? af : en);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pinWords = PIN[lang ? 1 : 0];
  // A long name gets smaller letters, so it stays in one piece beside the buddy.
  const longest = Math.max(...pinWords.hi(child?.nickname ?? "").split(/\s+/).map((x) => x.length));
  const hello = Math.min(31, Math.max(17, (Math.min(width, 800) - 134) / (longest * 0.57)));
  const says = !!problem && (
    <Text accessibilityRole="alert" style={s.body}>
      {problem}
    </Text>
  );
  const settings = onClose && stage !== "pin" && (
    <InkButton
      other
      label={t("Connection settings", "Verbindinginstellings")}
      onPress={onClose}
      disabled={busy}
    />
  );
  const title = (words) => (
    <Text accessibilityRole="header" style={s.title}>
      {words}
    </Text>
  );
  const sheet = (content) => (
    <Taped style={s.sheet}>
      {content}
      {says}
      {settings && <View style={s.buttons}>{settings}</View>}
    </Taped>
  );

  let page;
  if (stage === "children")
    page = (
      <>
        {title(t("Who is learning?", "Wie leer?"))}
        <View style={s.profiles}>
          <NoteGrid centre>
            {children.map((c, i) => (
              <StickyNote
                key={c.id}
                index={i}
                centre
                label={c.nickname}
                disabled={busy}
                picture={
                  <Image
                    accessible={false}
                    source={buddies[c.avatarKey] || buddies.lion}
                    resizeMode="contain"
                    style={s.profile}
                  />
                }
                onPress={() => onChoose(c)}
              />
            ))}
          </NoteGrid>
        </View>
        {says}
        {settings && <View style={[s.buttons, s.sheet]}>{settings}</View>}
      </>
    );
  else if (stage === "pin")
    page = (
      <>
        <View style={s.who}>
          <View style={s.portrait}>
            <Image
              accessible={false}
              source={buddies[child.avatarKey] || buddies.lion}
              resizeMode="contain"
              style={{ width: 62, height: 62 }}
            />
          </View>
          <Text
            accessibilityRole="header"
            style={[
              s.title,
              { flexShrink: 1, fontSize: hello, lineHeight: Math.round(hello * 1.16) },
            ]}
          >
            {pinWords.hi(child.nickname)}
          </Text>
        </View>
        {sheet(
          <>
            <Text style={[s.body, { textAlign: "center" }]}>{pinWords.type}</Text>
            <TextInput
              style={[s.input, { letterSpacing: 12 }]}
              value={pin}
              onChangeText={onPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              placeholder="PIN"
              placeholderTextColor={INK_SOFT}
              accessibilityLabel="PIN"
            />
            <View style={s.buttons}>
              <InkButton
                label={t("Sign in", "Meld aan")}
                onPress={onSignIn}
                disabled={busy || !/^\d{4}$/.test(pin)}
              />
              <InkButton other label={t("Back", "Terug")} onPress={onBack} disabled={busy} />
            </View>
          </>,
        )}
      </>
    );
  else
    page = (
      <>
        {title(t("Connect your account", "Koppel jou rekening"))}
        {sheet(
          !connected ? (
            <Text style={s.body}>
              {t(
                "The shared preview backend is not connected yet. No account details are collected.",
                "Die gedeelde voorskoubediener is nog nie gekoppel nie. Geen rekeningbesonderhede word versamel nie.",
              )}
            </Text>
          ) : (
            <>
              <Text style={s.body}>
                {t("Ask your parent for a linking code.", "Vra jou ouer vir ’n koppelkode.")}
              </Text>
              <TextInput
                style={s.input}
                value={code}
                onChangeText={onCode}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={40}
                accessibilityLabel={t("Linking code", "Koppelkode")}
              />
              <View style={s.buttons}>
                <InkButton
                  label={t("Connect", "Koppel")}
                  onPress={onLink}
                  disabled={busy || !code.trim()}
                />
              </View>
            </>
          ),
        )}
      </>
    );

  return (
    <View style={s.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <Paper scrolls curves={insets.top + 240} />
        <View
          style={[
            s.page,
            {
              paddingTop: insets.top + 8,
              paddingBottom: insets.bottom + 24,
              paddingLeft: insets.left + 20,
              paddingRight: insets.right + 20,
            },
          ]}
        >
          <View style={s.top}>
            <Image
              accessible
              accessibilityRole="image"
              accessibilityLabel="Wraggies: Nou verstaan ek!"
              source={logo}
              resizeMode="contain"
              style={{ width: 98, height: 47 }}
            />
            <DashedButton label={lang ? "AF" : "EN"} onPress={onLang} disabled={busy} />
          </View>
          {page}
          <Text style={s.small}>
            {t(
              "Preview only. The device connection is stored securely; your PIN is not saved.",
              "Slegs voorskou. Die toestelkoppeling word veilig gestoor; jou PIN word nie gestoor nie.",
            )}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PAPER },
  quiet: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: PAPER,
  },
  page: { width: "100%", maxWidth: 800, alignSelf: "center", gap: 18 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: {
    fontFamily: DISPLAY_SEMIBOLD,
    fontSize: 31,
    lineHeight: 36,
    color: TEXT,
    textAlign: "center",
  },
  profiles: { width: "100%", marginTop: 6 },
  profile: { width: 92, height: 92 },
  who: {
    maxWidth: "100%",
    flexDirection: "row",
    alignSelf: "center",
    alignItems: "center",
    gap: 14,
  },
  portrait: {
    width: 76,
    height: 76,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff",
    borderRadius: 38,
    backgroundColor: MINT.noteMint,
  },
  sheet: { width: "100%", maxWidth: 440, alignSelf: "center", gap: 14 },
  buttons: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 },
  body: { fontFamily: "NunitoSans_700Bold", fontSize: 17, lineHeight: 24, color: TEXT },
  input: {
    minHeight: 60,
    borderWidth: 2,
    borderColor: INK,
    borderRadius: 10,
    backgroundColor: "#fff",
    padding: 12,
    fontFamily: "NunitoSans_800ExtraBold",
    fontSize: 26,
    color: TEXT,
    textAlign: "center",
  },
  small: {
    marginTop: "auto",
    fontFamily: "NunitoSans_700Bold",
    fontSize: 14,
    lineHeight: 20,
    color: INK_SOFT,
    textAlign: "center",
  },
});
