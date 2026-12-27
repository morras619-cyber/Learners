// The child's home on the phone, in the approved Sketchbook look: the same page as the website's
// (src/app/kids/home/Sketchbook.tsx). What it says and offers comes from the server's one planner
// (GET home, src/lib/home-view.ts). One invitation, an equally clear other choice, and the six
// destinations. Nothing here decides what the child should do.
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Breathing,
  DashedButton,
  DestinationPicture,
  INK,
  INK_SOFT,
  InkButton,
  NoteGrid,
  Paper,
  PrototypeNotice,
  PrototypeWord,
  StickyNote,
  SubjectPicture,
  Taped,
} from "./SketchParts";
const buddies = {
  elephant: require("./assets/sketch/elephant-idle.webp"),
  fox: require("./assets/sketch/fox-idle.webp"),
  giraffe: require("./assets/sketch/giraffe-idle.webp"),
  lion: require("./assets/sketch/lion-idle.webp"),
  owl: require("./assets/sketch/owl-idle.webp"),
  panda: require("./assets/sketch/panda-idle.webp"),
  penguin: require("./assets/sketch/penguin-idle.webp"),
  rabbit: require("./assets/sketch/rabbit-idle.webp"),
  rhino: require("./assets/sketch/rhino-idle.webp"),
  zebra: require("./assets/sketch/zebra-idle.webp"),
};
const logo = require("./assets/sketch/wraggies-logo.webp");

/** `home`: the server's page (sketchHome.cjs), null while it is asked for the first time.
 *  `fresh`: false while it is asked again, so an invitation that may be over is not shown. */
export default function SketchHome({
  home,
  fresh,
  failed,
  lang,
  busy,
  onRetry,
  onInvite,
  onOpen,
  onLogout,
}) {
  const t = (en, af) => (lang ? af : en);
  const { width, height } = useWindowDimensions();
  const scroll = useRef(null);
  const choices = useRef(0);
  const [later, setLater] = useState(null);
  const toChoices = () => scroll.current?.scrollTo({ y: choices.current, animated: true });
  // Short landscape phones: greeting and invitation side by side, so both are in view.
  const low = height <= 420 && width > height;
  const beside = low || width >= 960;
  const w = home?.words;
  const young = home?.grades === "young" && !low;
  const senior = home?.grades === "senior";
  const buddyHeight = low ? 88 : senior ? 96 : young ? Math.min(220, Math.max(132, width * 0.42)) : width >= 600 ? 180 : 132;

  const invitation = () => {
    if (failed)
      return (
        <View style={s.invite} accessibilityLiveRegion="polite">
          <Text style={s.about}>
            {t(
              "We can't open your page now. Your work is saved.",
              "Ons kan nie nou jou bladsy oopmaak nie. Jou werk is gestoor.",
            )}
          </Text>
          <View style={s.choices}>
            <InkButton label={t("Try again", "Probeer weer")} onPress={onRetry} />
          </View>
        </View>
      );
    if (!home || !fresh)
      return (
        <ActivityIndicator
          color={INK}
          accessibilityLabel={t("Loading", "Laai")}
          style={s.loading}
        />
      );
    const b = home.board;
    const line = [
      s.line,
      young && { fontSize: 28, lineHeight: 34 },
      senior && { fontSize: 21, lineHeight: 26 },
      low && s.lowLine,
    ];
    return (
      <>
        {home.grades === "young" && b.subject ? (
          <>
            <Text style={line}>{b.title}</Text>
            <View style={s.subject}>
              <SubjectPicture code={b.subject.code} />
              <Text style={s.subjectName}>{b.subject.name}</Text>
            </View>
          </>
        ) : b.hook ? (
          <>
            <Text style={line}>{b.title}</Text>
            <Text style={[s.about, young && { fontSize: 20 }]}>{b.line}</Text>
          </>
        ) : (
          <>
            <Text style={s.kicker}>{b.title}</Text>
            <Text style={line}>{b.line}</Text>
          </>
        )}
        <View style={[s.choices, low && { marginTop: 10 }]}>
          <InkButton
            label={b.action}
            arrow
            disabled={busy}
            onPress={home.invites ? onInvite : toChoices}
          />
          {home.invites && (
            <InkButton
              other
              label={home.somethingElse.label}
              name={home.somethingElse.name}
              onPress={toChoices}
            />
          )}
        </View>
      </>
    );
  };

  return (
    <View style={s.screen}>
      <Paper />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView ref={scroll} contentContainerStyle={[s.page, low && { paddingTop: 8 }]}>
          <View style={s.top}>
            <Image
              accessible
              accessibilityRole="image"
              accessibilityLabel={w?.logoAlt ?? "Wraggies"}
              source={logo}
              resizeMode="contain"
              style={low ? { width: 83, height: 40 } : { width: 108, height: 52 }}
            />
            {home?.showsDraft && <PrototypeWord word={w.prototype} notice={w.warning} />}
            <View style={{ marginLeft: "auto" }}>
              <DashedButton
                label={w?.logOut ?? t("Log out", "Teken uit")}
                disabled={busy}
                onPress={onLogout}
              />
            </View>
          </View>
          <View style={[s.lead, beside && s.beside]}>
            {home && (
              <View style={[s.hello, beside && { flex: 1 }]}>
                <View style={{ alignItems: "center" }}>
                  <Breathing still={senior}>
                    <Image
                      accessible={false}
                      source={buddies[home.avatar] ?? buddies.lion}
                      resizeMode="contain"
                      style={{ height: buddyHeight, width: buddyHeight * 0.66 }}
                    />
                  </Breathing>
                  {!senior && !!home.buddyName && <Text style={s.tag}>{home.buddyName}</Text>}
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    accessibilityRole="header"
                    style={[
                      s.greeting,
                      senior && { fontSize: 30, lineHeight: 34 },
                      low && { fontSize: 30, lineHeight: 34 },
                    ]}
                  >
                    {home.greeting}
                  </Text>
                  <View style={s.gradeRow}>
                    <View style={s.highlight} />
                    <Text style={s.grade}>{home.grade}</Text>
                  </View>
                </View>
              </View>
            )}
            <View style={beside && { flex: 1.3 }}>
              <Taped compact={low}>
                {invitation()}
              </Taped>
            </View>
          </View>
          {home && (
            <View onLayout={(e) => (choices.current = e.nativeEvent.layout.y)}>
              <Text accessibilityRole="header" style={s.pinned}>
                {w.pinned}
              </Text>
              <NoteGrid six>
                {home.destinations.map((d, i) => (
                  <StickyNote
                    key={d.id}
                    index={i}
                    label={d.label}
                    name={d.note ? `${d.label}. ${d.note}` : d.label}
                    note={d.note}
                    picture={<DestinationPicture index={i} size={young ? 52 : 30} />}
                    onPress={() => (d.ready ? onOpen(d.id) : setLater(d))}
                  />
                ))}
              </NoteGrid>
            </View>
          )}
          {home?.showsDraft && <PrototypeNotice>{w.warning}</PrototypeNotice>}
        </ScrollView>
      </SafeAreaView>
      {later && (
        <Modal transparent animationType="fade" onRequestClose={() => setLater(null)}>
          <View style={s.shade}>
            <View style={s.dialog} accessibilityViewIsModal>
              <Text accessibilityRole="header" style={s.subjectName}>
                {later.label}
              </Text>
              <Text style={[s.about, { textAlign: "center" }]}>
                {later.id === "world" ? w.later.world : w.later.other}
              </Text>
              {/* Never a dead end: the first note always works. */}
              <View style={s.dialogButtons}>
                <InkButton
                  label={home.destinations[0].label}
                  onPress={() => {
                    setLater(null);
                    onOpen("learn");
                  }}
                />
              </View>
              <Pressable accessibilityRole="button" onPress={() => setLater(null)} style={s.close}>
                <Text style={s.closeText}>{w.close}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const BLACK = "NunitoSans_800ExtraBold";
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fffdf6" },
  page: {
    width: "100%",
    maxWidth: 1132,
    alignSelf: "center",
    padding: 16,
    paddingBottom: 32,
    gap: 18,
  },
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
  },
  lead: { gap: 24 },
  beside: { flexDirection: "row", alignItems: "center" },
  hello: { flexDirection: "row", alignItems: "center", gap: 12 },
  tag: {
    marginTop: -20,
    borderWidth: 2,
    borderColor: INK,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    fontFamily: BLACK,
    fontSize: 14,
    color: INK,
    transform: [{ rotate: "-3deg" }],
  },
  greeting: { fontFamily: BLACK, fontSize: 38, lineHeight: 42, color: INK },
  gradeRow: { alignSelf: "flex-start", marginTop: 8 },
  highlight: {
    position: "absolute",
    left: -2,
    right: -2,
    bottom: 1,
    height: "45%",
    backgroundColor: "#ffd99a",
  },
  grade: { fontFamily: BLACK, fontSize: 18, color: INK_SOFT },
  invite: { gap: 8 },
  loading: { minHeight: 120 },
  kicker: {
    fontFamily: BLACK,
    fontSize: 14,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: "#5b50c8",
  },
  line: {
    marginTop: 8,
    fontFamily: BLACK,
    fontSize: 24,
    lineHeight: 30,
    color: INK,
  },
  lowLine: { fontSize: 18, lineHeight: 22, marginTop: 2 },
  about: {
    marginTop: 8,
    fontFamily: "NunitoSans_700Bold",
    fontSize: 18,
    lineHeight: 24,
    color: INK,
  },
  subject: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  subjectName: { flexShrink: 1, fontFamily: BLACK, fontSize: 22, color: INK },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 18 },
  pinned: {
    fontFamily: BLACK,
    fontSize: 22,
    color: INK,
    marginTop: 8,
    marginBottom: 4,
  },
  shade: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(16,91,86,0.35)",
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
    borderWidth: 2.5,
    borderColor: INK,
    borderRadius: 16,
    backgroundColor: "#fff",
    padding: 20,
  },
  dialogButtons: { flexDirection: "row", marginTop: 16 },
  close: {
    minHeight: 52,
    minWidth: 120,
    marginTop: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { fontFamily: BLACK, fontSize: 18, color: INK },
});
