import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { GoldButton } from "./PremiumUI";
import React, { useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import PageScene from "./PageScene";
import CentreIntro from "./CentreIntro";
import AdventureHome from "./AdventureHome";
import { BrandWordmark } from "./BrandLogo";
import LiveLearningCentre from "./LiveLearningCentre";
import LiveTutor from "./LiveTutor";
import Welcome from "./Welcome";
import LivePractice from "./LivePractice";
import { buddies } from "./mascotAssets";
import { landscape, isRealArtwork } from "./PracticePolishArt";
const { centres } = require("./model.cjs");
const { tutorNext, tutorWords } = require("./tutorFlow.cjs");
const { welcomeReply } = require("./welcomeFlow.cjs");
// The Pizza Shop playtest: in preview builds and the test environment (founder, 18 December 2026:
// every learner sees it in Learners World); left out of production builds until it is reviewed.
const PizzaShopPreview =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1" || process.env.EXPO_PUBLIC_PIZZA_SHOP === "1"
    ? require("./PizzaShopPreview").default
    : null;

export default function LiveLearner({
  api,
  token,
  profile,
  buddy: saved,
  onExpired,
  onLogout,
  busy,
}) {
  const [page, setPage] = useState("home");
  // A new child's welcome (founder, 18 December 2026): asked once when the app opens.
  const [welcome, setWelcome] = useState(null);
  const [buddyKey, setBuddyKey] = useState(null);
  const buddy = (buddyKey && buddies[buddyKey]) || saved;
  useEffect(() => {
    let live = true;
    api
      .welcome(token)
      .then((data) => {
        const reply = welcomeReply(data);
        if (live && reply.needed) {
          setWelcome(reply);
          setPage("welcome");
        }
      })
      .catch(() => {}); // no welcome is fine; Home works as before
    return () => {
      live = false;
    };
  }, [api, token]);
  const [practice, setPractice] = useState(false);
  // The Pizza Shop: the topic it was opened for, and a check or practice it sent the child to.
  const [pizzaTopic, setPizzaTopic] = useState(null);
  const [pizzaRun, setPizzaRun] = useState(null);
  const pizzaPractice = (topicId) =>
    api
      .startPractice(token, topicId)
      .then((r) => {
        setPizzaRun({ sessionId: r.sessionId });
        setPage("pizza-run");
      })
      .catch((e) => e.message === "unauthorized" && onExpired());
  const [atPracticeRoot, setAtPracticeRoot] = useState(true);
  const [viewportHeight, setViewportHeight] = useState(0);
  const scrollRef = useRef(null);
  const practiceChanged = (active) => {
    setPractice(active);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const lang = profile.language === "af" || profile.language === "af-ZA" ? 1 : 0;
  const t = (en, af) => (lang ? af : en);
  // The Home mission panel's one button: what the tutor says comes next (founder direction,
  // 18 December 2026). Asked again each time Home shows, so it follows the child's progress.
  const [next, setNext] = useState(null);
  useEffect(() => {
    if (page !== "home") return;
    let live = true;
    api
      .next(token)
      .then((data) => live && setNext(tutorNext(data)))
      .catch((e) => {
        if (live && e.message === "unauthorized") onExpired();
      });
    return () => {
      live = false;
    };
  }, [api, token, page, onExpired]);
  const words = next && tutorWords(next, lang);
  const mission = words && {
    label: words.label,
    status: words.status,
    start: () => (words.go ? setPage("tutor") : open("practice")),
  };
  const tutoring = page === "tutor" || page === "welcome" || page === "pizza-run";
  const open = (id) => {
    if (id === "practice") setAtPracticeRoot(true);
    setPage(id === "practice" ? "learn" : id);
  };
  const showLandscape = page === "learn" && atPracticeRoot && !practice && isRealArtwork(landscape);
  const selected = centres.find((item) => item[0] === page);
  if (page === "pizza-preview" && PizzaShopPreview)
    return (
      <PizzaShopPreview
        api={api}
        token={token}
        topicId={pizzaTopic}
        onClose={() => setPage(welcome ? "welcome" : "world")}
        onCheck={(sessionId) => {
          setPizzaRun({ sessionId });
          setPage("pizza-run");
        }}
        onPractice={pizzaPractice}
        onExpired={onExpired}
      />
    );
  return (
    <PageScene
      home={page === "home"}
      source={
        practice || tutoring
          ? undefined
          : page === "learn"
            ? showLandscape
              ? landscape
              : require("./assets/adventure/academy.webp")
            : require("./assets/adventure/landscape.webp")
      }
    >
      {!practice && !tutoring && page !== "home" && (
        <View style={s.header}>
          <BrandWordmark />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Home", "Tuis")}
            onPress={() => setPage("home")}
            style={s.homeButton}
          >
            <Ionicons name="home-outline" size={23} color={WRAGGIES.teal} />
          </Pressable>
          <GoldButton disabled={busy} onPress={onLogout} style={s.button}>
            <Ionicons name="log-out-outline" size={19} color={WRAGGIES.ink} />
            <Text style={s.label}>{t("Sign out", "Meld af")}</Text>
          </GoldButton>
        </View>
      )}
      {page === "home" ? (
        <AdventureHome
          tools={{ action: onLogout, busy }}
          live
          lang={lang}
          grade={profile.gradeNumber}
          name={profile.nickname}
          buddy={buddy}
          centres={centres}
          open={open}
          mission={mission}
        />
      ) : (
        <View style={s.viewport}>
          <ScrollView
            key={page}
            ref={scrollRef}
            onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
            style={s.viewport}
            bounces={!practice && !tutoring}
            nestedScrollEnabled
            contentContainerStyle={[
              s.content,
              page !== "learn" && !tutoring && { flexGrow: 1, justifyContent: "center" },
              (practice || tutoring) && s.practiceContent,
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                s.panel,
                page === "learn" && s.learningPanel,
                (showLandscape || page !== "learn") && s.landscapePanel,
                (practice || tutoring) && s.practicePanel,
              ]}
            >
              {page === "pizza-run" && pizzaRun ? (
                <LivePractice
                  key={pizzaRun.sessionId}
                  api={api}
                  token={token}
                  sessionId={pizzaRun.sessionId}
                  lang={lang}
                  buddy={buddy}
                  onExpired={onExpired}
                  onClose={() => {
                    setPizzaRun(null);
                    setPage("pizza-preview");
                  }}
                  viewportHeight={viewportHeight}
                />
              ) : page === "welcome" && welcome ? (
                <Welcome
                  api={api}
                  token={token}
                  lang={lang}
                  nickname={profile.nickname}
                  welcome={welcome}
                  onBuddy={setBuddyKey}
                  pizzaShop={!!PizzaShopPreview}
                  onPizzaShop={(topicId) => {
                    setPizzaTopic(topicId || null);
                    // Back from the game, the welcome carries on with the look around.
                    setWelcome({ ...welcome, resumeAt: "tour" });
                    setPage("pizza-preview");
                  }}
                  onExpired={onExpired}
                  onDone={() => {
                    setWelcome(null);
                    setPage("home");
                  }}
                />
              ) : tutoring ? (
                <LiveTutor
                  api={api}
                  token={token}
                  lang={lang}
                  buddy={buddy}
                  onExpired={onExpired}
                  onClose={() => setPage("home")}
                  onOpenPractice={() => open("practice")}
                />
              ) : page === "learn" ? (
                <LiveLearningCentre
                  api={api}
                  token={token}
                  profile={profile}
                  buddy={buddy}
                  onExpired={onExpired}
                  onPracticeChange={practiceChanged}
                  onRootChange={setAtPracticeRoot}
                  viewportHeight={viewportHeight}
                />
              ) : page === "world" && PizzaShopPreview ? (
                <CentreIntro live centre={selected} lang={lang}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t("Play Pizza Shop", "Speel Pizzawinkel")}
                    onPress={() => setPage("pizza-preview")}
                    style={s.gameCard}
                  >
                    <Image
                      source={require("./assets/adventure/pizza.webp")}
                      resizeMode="cover"
                      style={s.gameImage}
                    />
                    <View style={s.gameDetails}>
                      <Text style={s.gameTitle}>{t("Pizza Shop", "Pizzawinkel")}</Text>
                      <Text style={s.body}>
                        {t(
                          "Make pizzas and complete orders!",
                          "Maak pizzas en voltooi bestellings!",
                        )}
                      </Text>
                      <Text style={s.gameAction}>{t("Play now  ›", "Speel nou  ›")}</Text>
                    </View>
                  </Pressable>
                  <Text style={s.playtestNote}>
                    {t(
                      "Development playtest · Game stars do not count toward learner progress or rewards.",
                      "Ontwikkelingstoets · Spelsterre tel nie vir leerdervordering of belonings nie.",
                    )}
                  </Text>
                </CentreIntro>
              ) : (
                <CentreIntro live calendar={page === "calendar"} centre={selected} lang={lang} />
              )}
            </View>
          </ScrollView>
        </View>
      )}
    </PageScene>
  );
}
const s = StyleSheet.create({
  viewport: { flex: 1 },
  practiceContent: { flexGrow: 1 },
  practicePanel: { flex: 1, padding: 0 },
  header: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  content: { width: "100%", maxWidth: 1100, alignSelf: "center" },
  panel: { padding: 12, gap: 12, backgroundColor: "#FFF7E6" },
  learningPanel: { paddingTop: 0 },
  landscapePanel: { backgroundColor: "transparent", paddingBottom: 18 },
  homeButton: {
    backgroundColor: "#fff7e6",
    borderRadius: 16,
    minWidth: 44,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  button: { flexDirection: "row", gap: 4, paddingHorizontal: 9 },
  label: { fontFamily: DISPLAY_SEMIBOLD, color: WRAGGIES.ink, textAlign: "center" },
  body: { fontFamily: "NunitoSans_400Regular", color: WRAGGIES.ink, fontSize: 16 },
  gameCard: {
    backgroundColor: "#FFF7E6",
    borderWidth: 2,
    borderColor: WRAGGIES.gold,
    borderRadius: 20,
    padding: 12,
    gap: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  gameImage: { width: 96, height: 96, borderRadius: 14 },
  gameDetails: { flex: 1, gap: 4 },
  gameTitle: { fontFamily: DISPLAY_SEMIBOLD, fontSize: 22, color: WRAGGIES.teal },
  gameAction: { fontFamily: "NunitoSans_800ExtraBold", color: WRAGGIES.teal, fontSize: 16 },
  playtestNote: {
    fontFamily: "NunitoSans_400Regular",
    fontSize: 12,
    color: WRAGGIES.ink,
    textAlign: "center",
  },
});
