// The child's home on the phone, in the Soft Mint look: the same page as the website's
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
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { poseArt } from "./livingMascot/poseArt";
import {
  DestinationPicture,
  Heading,
  INK,
  INK_SOFT,
  InkButton,
  NoteGrid,
  PAPER,
  Paper,
  PrototypeNotice,
  PrototypeWord,
  StickyNote,
  SubjectPicture,
  TEXT,
  Taped,
  DashedButton,
} from "./SketchParts";
const { welcomeSink } = require("./mascotGrounding.cjs");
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
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroll = useRef(null);
  const choices = useRef(0);
  const [later, setLater] = useState(null);
  const toChoices = () => scroll.current?.scrollTo({ y: choices.current, animated: true });
  // Short landscape phones: a smaller top, and the words beside the two choices, so the invitation
  // is in view at once. On a computer-wide screen too.
  const low = height <= 430 && width > height;
  const beside = fontScale <= 1.3 && (low || width >= 1040);
  const roomy = width >= 500;
  const wide = width >= 730;
  const side = roomy ? (width >= 1092 ? 20 : width * 0.06) : width <= 370 ? 12 : 20;
  const logoWidth = low ? 84 : width <= 370 ? 88 : 98;
  const w = home?.words;
  const young = home?.grades === "young" && !low;
  const senior = home?.grades === "senior";
  const buddyHeight = low ? 106 : wide ? 206 : roomy ? 180 : width <= 370 || fontScale > 1.3 ? 116 : 139;
  const full = low ? 30 : width >= 1040 ? 50 : roomy ? 44 : senior || width <= 370 ? 31 : 36;
  // A long name gets smaller letters, so it stays in one piece beside the buddy (as on the website).
  const longest = Math.max(1, ...(home?.greeting ?? "").split(/\s+/).map((x) => x.length));
  const room = width - (roomy ? 320 : width <= 370 ? 170 : 200);
  const greeting = Math.min(full, Math.max(17, room / (longest * 0.57)));

  const invitation = () => {
    if (failed)
      return (
        <View accessibilityLiveRegion="polite">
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
      wide && { fontSize: 29, lineHeight: 35 },
      young && { fontSize: 28, lineHeight: 34 },
      senior && { fontSize: 21, lineHeight: 26 },
      low && { fontSize: 20, lineHeight: 24 },
    ];
    return (
      <View style={beside && s.row}>
        <View style={beside && { flex: 1 }}>
          {/* The mascot's hook or the plan's heading, then what it is about. */}
          <Text style={[s.kicker, (young || (wide && !low)) && { fontSize: 18, lineHeight: 24 }]}>
            {b.title}
          </Text>
          {home.grades === "young" && b.subject ? (
            <View style={s.subject}>
              <SubjectPicture code={b.subject.code} />
              <Text style={line}>{b.subject.name}</Text>
            </View>
          ) : (
            <Text style={line}>{b.line}</Text>
          )}
        </View>
        <View style={[s.choices, beside ? { flex: 1, marginTop: 0 } : wide && { maxWidth: 480 }]}>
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
      </View>
    );
  };

  return (
    <View style={s.screen}>
      <ScrollView ref={scroll} contentContainerStyle={{ flexGrow: 1 }}>
        {/* The paper moves with the page: the buddy stays on the mint. */}
        <Paper scrolls curves={insets.top + (low ? 180 : wide ? 330 : roomy ? 270 : 310)} flat={roomy} />
        <View
          style={[
            s.page,
            {
              paddingTop: insets.top,
              paddingBottom: insets.bottom + 24,
              paddingLeft: insets.left + side,
              paddingRight: insets.right + side,
            },
          ]}
        >
          <View style={[s.top, { minHeight: low ? 50 : wide ? 82 : 68 }]}>
            <Image
              accessible
              accessibilityRole="image"
              accessibilityLabel={w?.logoAlt ?? "Wraggies"}
              source={logo}
              resizeMode="contain"
              style={wide && !low ? { width: 125, height: 60 } : { width: logoWidth, height: logoWidth * 0.48 }}
            />
            {home?.showsDraft && <PrototypeWord word={w.prototype} notice={w.warning} />}
            <View style={{ marginLeft: "auto" }}>
              <DashedButton
                plain
                label={w?.logOut ?? t("Log out", "Teken uit")}
                disabled={busy}
                onPress={onLogout}
              />
            </View>
          </View>
          {home ? (
            <View style={[s.hello, { minHeight: buddyHeight - 7 }]}>
              <View style={[s.name, roomy && { paddingLeft: 12 }, low && { paddingTop: 0, paddingBottom: 8 }]}>
                <Text
                  accessibilityRole="header"
                  maxFontSizeMultiplier={1.6}
                  style={[s.greeting, { fontSize: greeting, lineHeight: Math.round(greeting * 1.12) }]}
                >
                  {home.greeting}
                </Text>
                <Text style={[s.grade, roomy && !low && { fontSize: 19 }]}>
                  {home.grade}
                  {!senior && !!home.buddyName && ` · ${home.buddyName}`}
                </Text>
              </View>
              {/* The child's own buddy, standing just behind the card's edge. */}
              <Image
                accessible={false}
                source={(poseArt[home.avatar] ?? poseArt.lion).welcoming}
                resizeMode="contain"
                style={{
                  width: buddyHeight,
                  height: buddyHeight,
                  marginBottom: -welcomeSink(home.avatar, buddyHeight),
                  marginTop: low ? -24 : 0,
                  marginRight: low ? "17%" : width >= 1040 ? "10%" : roomy ? "6%" : 5,
                }}
              />
            </View>
          ) : (
            <View style={{ height: 40 }} />
          )}
          <Taped compact={low} style={roomy && !low && { padding: 26 }}>
            {invitation()}
          </Taped>
          {home && (
            <View onLayout={(e) => (choices.current = e.nativeEvent.layout.y)}>
              <Heading style={s.pinned}>{w.pinned}</Heading>
              <NoteGrid>
                {home.destinations.map((d, i) => (
                  <StickyNote
                    key={d.id}
                    index={i}
                    label={d.label}
                    name={d.note ? `${d.label}. ${d.note}` : d.label}
                    note={d.note}
                    picture={<DestinationPicture index={i} size={young ? 52 : wide ? 44 : 36} />}
                    onPress={() => (d.ready ? onOpen(d.id) : setLater(d))}
                  />
                ))}
              </NoteGrid>
            </View>
          )}
          {home?.showsDraft && (
            <View style={s.foot}>
              <PrototypeNotice>{w.warning}</PrototypeNotice>
            </View>
          )}
        </View>
      </ScrollView>
      {later && (
        <Modal transparent animationType="fade" onRequestClose={() => setLater(null)}>
          <View style={s.shade}>
            <View style={s.dialog} accessibilityViewIsModal>
              <Text accessibilityRole="header" style={s.line}>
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
const BOLD = "NunitoSans_700Bold";
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PAPER },
  page: { width: "100%", maxWidth: 1000, alignSelf: "center" },
  top: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },
  hello: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  name: {
    flex: 1,
    minWidth: 0,
    alignSelf: "center",
    paddingTop: 10,
    paddingBottom: 22,
    paddingLeft: 8,
  },
  greeting: { fontFamily: DISPLAY_SEMIBOLD, color: TEXT },
  grade: { marginTop: 5, fontFamily: BOLD, fontSize: 16, color: TEXT },
  loading: { minHeight: 120 },
  row: { flexDirection: "row", alignItems: "center", gap: 20 },
  kicker: { fontFamily: BOLD, fontSize: 15, lineHeight: 20, color: INK_SOFT },
  line: {
    flexShrink: 1,
    marginTop: 2,
    fontFamily: DISPLAY_SEMIBOLD,
    fontSize: 23,
    lineHeight: 28,
    color: TEXT,
  },
  about: { fontFamily: BOLD, fontSize: 18, lineHeight: 24, color: TEXT },
  subject: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 15 },
  pinned: { marginTop: 24, marginBottom: 2 },
  foot: { marginTop: 14 },
  shade: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(16,91,86,0.4)",
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
    borderRadius: 4,
    borderBottomRightRadius: 18,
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
