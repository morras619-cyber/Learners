import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { usePageLayout } from "./PageScene";
import { useLiveConnection } from "./liveConnection";
import { DestinationPicture, PageTitle, TEXT, Taped, useSketch } from "./SketchParts";
import LiveCentre, { LIVE_CENTRES } from "./LiveCentres";
const art = {
  homework: require("./assets/adventure/homework.webp"),
  exams: require("./assets/adventure/exams.webp"),
  world: require("./assets/adventure/world.webp"),
  plan: require("./assets/adventure/plan.webp"),
  club: require("./assets/adventure/club.webp"),
  calendar: require("./assets/adventure/plan.webp"),
};
/**
 * A centre's page. Signed in to a server, My Calendar (with the study plan in it) and the Exam Centre are the real
 * thing (LiveCentres.js); every other centre, and the preview app, says it is not connected yet.
 */
export default function CentreIntro(props) {
  const { centre, lang, children, calendar = false, live = false } = props;
  const connection = useLiveConnection();
  const page = calendar ? "calendar" : centre[0];
  if (!live || children || !connection || !LIVE_CENTRES.includes(page)) return <Card {...props} />;
  return (
    <LiveCentre
      key={page}
      page={page}
      connection={connection}
      lang={lang}
      intro={(content) => <Card {...props}>{content}</Card>}
    />
  );
}
/** The home tile's own small picture, by centre (its place on the home). */
const PICTURE = { exams: 1, homework: 2, world: 3, calendar: 4, plan: 4, club: 5 };
function Card({ centre, lang, children, calendar = false, live = false }) {
  const { split, short } = usePageLayout();
  const t = (a, b) => (lang ? b : a);
  const key = calendar ? "calendar" : centre[0];
  const sketch = useSketch();
  const notYet = calendar
    ? t("School calendar not connected yet.", "Skoolkalender nog nie gekoppel nie.")
    : live
      ? t("Not connected yet.", "Nog nie gekoppel nie.")
      : t(
          "This centre is a preview. Its full functionality is not connected yet.",
          "Hierdie sentrum is ’n voorskou. Die volle funksies is nog nie gekoppel nie.",
        );
  // The website's page: a title on the paper, and the page itself.
  if (sketch)
    return (
      <View style={[s.stage, { gap: 14 }]}>
        <PageTitle picture={<DestinationPicture index={PICTURE[key]} size={36} />}>
          {calendar ? t("My calendar", "My kalender") : centre[lang ? 3 : 2]}
        </PageTitle>
        {!(live && children) && (
          <Taped>
            {!calendar && <Text style={s.line}>{centre[lang ? 5 : 4]}</Text>}
            <Text style={s.line}>{notYet}</Text>
          </Taped>
        )}
        {children}
      </View>
    );
  const panel = [s.card, split && s.column, short && { padding: 8, gap: 5 }];
  return (
    <View style={[s.stage, split && s.split]}>
      <View style={panel}>
        <Image
          accessible={false}
          source={art[key]}
          style={[s.art, short && { height: 64 }]}
          resizeMode="contain"
        />
        <Text accessibilityRole="header" style={[s.title, short && { fontSize: 22 }]}>
          {calendar ? t("My calendar", "My kalender") : centre[lang ? 3 : 2]}
        </Text>
        {!calendar && <Text style={s.summary}>{centre[lang ? 5 : 4]}</Text>}
      </View>
      <View style={panel}>
        {!(live && children) && <Text style={s.copy}>{notYet}</Text>}
        {children}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  stage: { width: "100%", maxWidth: 980, alignSelf: "center", gap: 12 },
  split: { flexDirection: "row", alignItems: "center" },
  column: { flex: 1, minWidth: 0 },
  card: {
    borderRadius: 22,
    backgroundColor: "#fff7e6",
    borderColor: "#ffdda3",
    borderWidth: 2,
    borderBottomWidth: 4,
    padding: 12,
    gap: 8,
  },
  art: { height: 132, width: "100%" },
  title: { color: "#075353", fontFamily: DISPLAY_BOLD, fontSize: 28, textAlign: "center" },
  line: { color: TEXT, fontFamily: "NunitoSans_700Bold", fontSize: 17, lineHeight: 24 },
  summary: { color: "#062C29", fontFamily: DISPLAY_SEMIBOLD, fontSize: 17, textAlign: "center" },
  copy: { color: "#334d47", fontFamily: "NunitoSans_700Bold", fontSize: 15, textAlign: "center" },
});
