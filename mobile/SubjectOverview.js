import { usePageLayout } from "./PageScene";
import WorkshopEntry from "./Workshop";
import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import React, { useEffect, useEffectEvent, useState } from "react";
import { Image, ImageBackground, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Mascot from "./Mascot";
import ChallengeCard from "./ChallengeCard";
const { CHALLENGES } = require("./challengeWords.cjs");
const { subjectArtKey } = require("./subjectCarousel.cjs");
const { termArt, resumeForSubject } = require("./subjectOverview.cjs");

const worlds = {
  math: require("./assets/math.webp"),
  english: require("./assets/worlds/english.webp"),
  afrikaans: require("./assets/worlds/afrikaans.webp"),
  science: require("./assets/worlds/science.webp"),
  geography: require("./assets/worlds/geography.webp"),
  history: require("./assets/worlds/history.webp"),
  life: require("./assets/worlds/life.webp"),
  creative: require("./assets/worlds/creative.webp"),
  technology: require("./assets/worlds/technology.webp"),
};

const mathTerms = {
  1: require("./assets/term-1.webp"),
  2: require("./assets/term-2.webp"),
  3: require("./assets/term-3.webp"),
  4: require("./assets/term-4.webp"),
};

export default function SubjectOverview({
  subject,
  subjectCode,
  grade,
  buddy,
  lang,
  terms,
  showsDraft,
  onBack,
  onTerm,
  api,
  token,
  onOpen,
  onExpired,
  challenges = [],
  onChallenge,
  invitation = null,
  onStep,
  starting,
  startError,
}) {
  const { width, fontScale } = useWindowDimensions();
  const { split, short, usable } = usePageLayout();
  const paired = split && usable >= 680;
  const stacked = width < 330 || fontScale > 1.3;
  const t = (en, af) => (lang ? af : en);
  const [rounds, setRounds] = useState(null);
  const expired = useEffectEvent(() => onExpired());
  useEffect(() => {
    let live = true;
    api
      .openPractice(token)
      .then((data) => {
        if (live && data.version === 1 && Array.isArray(data.open))
          setRounds({ api, token, open: data.open });
      })
      .catch((e) => {
        if (live && e.message === "unauthorized") expired();
      });
    return () => {
      live = false;
    };
  }, [api, token]);
  const resume = resumeForSubject(
    rounds?.api === api && rounds?.token === token ? rounds.open : [],
    subjectCode,
  );
  const key = subjectArtKey(subjectCode);
  return (
    <View style={[s.root, paired && { flexDirection: "row", alignItems: "flex-start" }]}>
      <View style={paired && { width: "44%", gap: 6 }}>
        <Pressable accessibilityRole="button" onPress={onBack} style={s.back}>
          <Ionicons name="arrow-back" size={24} color={WRAGGIES.teal} />
          <Text style={s.backText}>{t("Back", "Terug")}</Text>
        </Pressable>
        <View style={[s.hero, stacked && s.stacked]}>
          <View pointerEvents="none" style={s.heroShape} />
          <View style={[s.mascotStage, stacked && s.mascotStacked]}>
            <Mascot source={buddy} style={s.mascot} />
          </View>
          <View style={[s.heroCopy, stacked && s.copyStacked]}>
            <ImageBackground
              source={require("./assets/subject-sign.webp")}
              resizeMode="stretch"
              imageStyle={s.signImage}
              style={s.frame}
            >
              <View style={s.sign}>
                <Text accessibilityRole="header" style={s.title}>
                  {subject?.name || t("Learning Centre", "Leersentrum")}
                </Text>
              </View>
            </ImageBackground>
            <Text style={s.grade}>
              {t("Grade", "Graad")} {grade}
            </Text>
            <Text style={s.intro}>
              {key === "math"
                ? t(
                    "Build strong maths skills step by step.",
                    "Bou sterk wiskundevaardighede stap vir stap.",
                  )
                : t("Discover and learn step by step.", "Ontdek en leer stap vir stap.")}
            </Text>
            {worlds[key] && (
              <Image
                accessible={false}
                source={worlds[key]}
                resizeMode="contain"
                style={[s.subjectArt, short && { height: 64 }]}
              />
            )}
          </View>
        </View>
        {showsDraft && (
          <View style={s.notice}>
            <Ionicons name="information-circle-outline" size={22} color="#986018" />
            <Text style={s.noticeText}>
              {t(
                "Prototype - content not yet teacher-reviewed",
                "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
              )}
            </Text>
          </View>
        )}
        {grade === 6 && subjectCode === "MATH" && showsDraft === true && (
          <WorkshopEntry lang={lang} buddy={buddy} />
        )}
      </View>
      <View style={paired && { flex: 1, minWidth: 0, gap: 10 }}>
        {invitation && (
          <View style={s.invitation}>
            <Text accessibilityRole="header" style={s.section}>
              {invitation.title}
            </Text>
            <Text style={s.intro}>{invitation.line}</Text>
            <Pressable
              accessibilityRole="button"
              disabled={starting}
              onPress={() => onStep(invitation.step)}
              style={({ pressed }) => [s.continue, pressed && s.pressed]}
            >
              <Text style={s.continueText}>{invitation.action}</Text>
            </Pressable>
          </View>
        )}
        <Text accessibilityRole="header" style={s.section}>
          {t("Explore your curriculum", "Verken jou kurrikulum")}
        </Text>
        <View style={s.grid}>
          {terms.map((term) => {
            const art = termArt(term.number);
            const illustration = key === "math" ? mathTerms[term.number] : null;
            return (
              <Pressable
                key={term.number}
                accessibilityRole="button"
                onPress={() => onTerm(term.number)}
                style={({ pressed }) => [s.card, stacked && s.cardWide, pressed && s.pressed]}
              >
                <View style={[s.artOval, { backgroundColor: art.tint }]}>
                  {illustration ? (
                    <Image
                      accessible={false}
                      source={illustration}
                      resizeMode="contain"
                      style={s.termIllustration}
                    />
                  ) : (
                    <View style={[s.iconTile, { backgroundColor: art.color }]}>
                      <Ionicons name={art.icon} size={39} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <View style={[s.cardWave, { backgroundColor: art.tint }]} />
                <View style={s.cardFooter}>
                  <Text style={s.term}>
                    {t("Term", "Kwartaal")} {term.number}
                  </Text>
                  <View style={s.chevron}>
                    <Ionicons name="chevron-forward" size={21} color={WRAGGIES.teal} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
        {!terms.length && (
          <Text style={s.intro}>{t("No terms available.", "Geen kwartale beskikbaar nie.")}</Text>
        )}
        {resume && (
          <Pressable
            accessibilityRole="button"
            onPress={() => onOpen(resume.sessionId)}
            style={({ pressed }) => [s.continue, pressed && s.pressed]}
          >
            <Ionicons name="play" size={22} color={WRAGGIES.teal} />
            <View style={s.continueCopy}>
              <Text style={s.continueText}>{t("Continue learning", "Leer verder")}</Text>
              <Text style={s.continueDetail}>{resume.topic.title}</Text>
            </View>
          </Pressable>
        )}
        {challenges.length > 0 && (
          <>
            <Text accessibilityRole="header" style={s.section}>
              {CHALLENGES[lang].moreWays}
            </Text>
            {challenges.map((kind) => (
              <ChallengeCard
                key={kind}
                kind={kind}
                title={CHALLENGES[lang][kind]}
                about={CHALLENGES[lang][kind + "About"]}
                disabled={starting}
                onPress={() => onChallenge(kind)}
              />
            ))}
          </>
        )}
        {startError && (
          <Text accessibilityRole="alert" style={s.intro}>
            {t("Could not open the round. Try again.", "Kon nie die rondte oopmaak nie. Probeer weer.")}
          </Text>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { gap: 12, paddingBottom: 22 },
  back: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  backText: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 17, color: WRAGGIES.teal },
  hero: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 220 },
  stacked: { flexDirection: "column", alignItems: "stretch" },
  heroShape: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    height: 108,
    borderRadius: 70,
    backgroundColor: "#E9DDF9",
    transform: [{ rotate: "-4deg" }],
  },
  mascotStage: { width: "40%", height: 224, alignSelf: "flex-end" },
  mascotStacked: { width: "100%", height: 165, alignSelf: "center" },
  mascot: { width: "100%", height: "100%" },
  heroCopy: { flex: 1, minWidth: 0, alignItems: "stretch" },
  copyStacked: { flex: 0 },
  frame: { minHeight: 106, paddingTop: 36, paddingBottom: 13, paddingHorizontal: 16 },
  signImage: { opacity: 1 },
  sign: {
    minHeight: 57,
    paddingHorizontal: 3,
    paddingVertical: 8,
    justifyContent: "center",
  },
  title: {
    color: "#FFF7E6",
    fontFamily: DISPLAY_BOLD,
    fontSize: 21,
    textAlign: "center",
    textShadowColor: "#083A37",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  grade: {
    alignSelf: "center",
    backgroundColor: "#FFDB8B",
    borderColor: "#E8AC49",
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 15,
    marginTop: -8,
    color: WRAGGIES.teal,
    fontFamily: DISPLAY_SEMIBOLD,
    fontSize: 16,
    textAlign: "center",
  },
  intro: {
    fontFamily: "NunitoSans_400Regular",
    color: WRAGGIES.ink,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8,
    textAlign: "center",
  },
  subjectArt: { width: "100%", height: 104 },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 11,
    borderRadius: 15,
    backgroundColor: "#FFF0CC",
  },
  noticeText: { flex: 1, color: "#526D67", fontFamily: "NunitoSans_400Regular", fontSize: 13 },
  section: {
    color: WRAGGIES.teal,
    fontFamily: DISPLAY_BOLD,
    fontSize: 22,
    textAlign: "center",
    marginVertical: 3,
  },
  invitation: {
    padding: 12,
    borderRadius: 19,
    backgroundColor: "#FFFCF6",
    borderWidth: 1,
    borderColor: "#FFDDA3",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    flexBasis: "46%",
    flexGrow: 1,
    minHeight: 132,
    borderRadius: 19,
    padding: 12,
    backgroundColor: "#FFFCF6",
    borderWidth: 1,
    borderColor: "#FFFFFF",
    elevation: 2,
    shadowColor: "#806447",
    shadowOpacity: 0.13,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    overflow: "hidden",
    justifyContent: "space-between",
    gap: 8,
  },
  cardWide: { flexBasis: "100%" },
  pressed: { opacity: 0.78 },
  artOval: {
    alignSelf: "center",
    width: 110,
    height: 76,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
  },
  termIllustration: { width: 100, height: 83 },
  iconTile: {
    width: 57,
    height: 57,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-8deg" }],
    shadowColor: WRAGGIES.ink,
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  cardWave: {
    position: "absolute",
    bottom: -20,
    left: -12,
    right: -12,
    height: 31,
    borderRadius: 50,
    transform: [{ rotate: "-3deg" }],
  },
  cardFooter: { flexDirection: "row", alignItems: "center", gap: 5 },
  term: { flex: 1, fontFamily: DISPLAY_SEMIBOLD, fontSize: 19, color: WRAGGIES.teal },
  chevron: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#DCECE5",
    alignItems: "center",
    justifyContent: "center",
  },
  continue: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: WRAGGIES.gold,
    borderRadius: 18,
    padding: 12,
    marginTop: 6,
  },
  continueCopy: { flexShrink: 1 },
  continueText: { fontFamily: DISPLAY_BOLD, fontSize: 19, color: WRAGGIES.teal },
  continueDetail: { fontFamily: "NunitoSans_400Regular", fontSize: 13, color: WRAGGIES.ink },
});
