import { PopPressable as Pressable } from "./PopPressable";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import { WRAGGIES } from "./brandTheme";
import { GoldButton } from "./PremiumUI";
import React, { useEffect, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AppState, Image, ScrollView, StyleSheet, Text, View } from "react-native";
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
import SketchHome from "./SketchHome";
import { DashedButton, Paper, SketchLook } from "./SketchParts";
const { centres, intelligentHome } = require("./model.cjs");
const { homePage, invitationNow, PAGES } = require("./sketchHome.cjs");
const { tutorNext, tutorWords } = require("./tutorFlow.cjs");
const { welcomeReply } = require("./welcomeFlow.cjs");
// The Pizza Shop playtest: in preview builds and the test environment (founder, 18 December 2026:
// every learner sees it in Learners World); left out of production builds until it is reviewed.
const PizzaShopPreview =
  process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1" || process.env.EXPO_PUBLIC_PIZZA_SHOP === "1"
    ? require("./PizzaShopPreview").default
    : null;
// Only a game that is really in this build makes the home's tile ready, as on the website.
const gameReady = !!PizzaShopPreview && require("./PizzaShopPreview").gameReady;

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
  // With the server's intelligent home, the home is the website's own page (LE2.14), asked for
  // each time it opens; an answer to an earlier visit is never shown as the invitation now.
  const sketch = intelligentHome();
  const [visit, setVisit] = useState(0);
  const [reply, setReply] = useState(null);
  const [failed, setFailed] = useState(null);
  const goHome = () => {
    setVisit((n) => n + 1);
    setPage("home");
  };
  useEffect(() => {
    if (!sketch) return;
    let live = true;
    api
      .home(token)
      .then((data) => live && setReply({ visit, token, home: homePage(data, gameReady) }))
      .catch((e) => {
        if (!live) return;
        if (e.message === "unauthorized") onExpired();
        else setFailed(visit);
      });
    return () => {
      live = false;
    };
  }, [api, token, sketch, visit, onExpired]);
  const home = reply?.token === token ? reply.home : null;
  // Back in the app after a while away: the home asks again what to offer now.
  useEffect(() => {
    if (!sketch || page !== "home") return;
    let away = false;
    const watch = AppState.addEventListener("change", (state) => {
      if (state === "background") away = true;
      else if (state === "active" && away) {
        away = false;
        setVisit((n) => n + 1);
      }
    });
    return () => watch.remove();
  }, [sketch, page]);
  // The tap on the invitation: the server asks the planner again (as the website does) before
  // anything starts. One tap at a time; what the child chooses meanwhile goes first.
  const [offered, setOffered] = useState(null);
  const [topicAt, setTopicAt] = useState(null);
  const [asking, setAsking] = useState(false);
  const tap = useRef(null);
  useEffect(() => () => void (tap.current = null), []);
  const invite = async () => {
    if (tap.current) return;
    const mine = (tap.current = {});
    setAsking(true);
    try {
      const now = invitationNow(await api.openInvitation(token, home.next.topicId));
      if (tap.current !== mine) return;
      if (now.go === "activity") {
        setOffered(now.next);
        setPage("tutor");
      } else if (now.go === "topic") {
        setTopicAt({ topic: now.topicId, subject: now.subjectCode });
        setAtPracticeRoot(false);
        setPage("learn");
      } else goHome();
    } catch (e) {
      if (tap.current !== mine) return;
      if (e.message === "unauthorized") onExpired();
      else setFailed(visit);
    } finally {
      if (tap.current === mine) {
        tap.current = null;
        setAsking(false);
      }
    }
  };
  useEffect(() => {
    if (sketch || page !== "home") return;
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
  }, [api, token, sketch, page, onExpired]);
  const words = next && tutorWords(next, lang);
  const mission = words && {
    label: words.label,
    status: words.status,
    start: () => (words.go ? setPage("tutor") : open("practice")),
  };
  const tutoring = page === "tutor" || page === "welcome" || page === "pizza-run";
  const open = (id) => {
    tap.current = null;
    setAsking(false);
    setTopicAt(null);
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
  const look = (what) => (
    <SketchLook value={sketch && (home?.grades ?? "middle")}>{what}</SketchLook>
  );
  if (sketch && page === "home")
    return look(
      <SketchHome
        home={home}
        fresh={reply?.visit === visit}
        failed={failed === visit}
        lang={lang}
        busy={busy || asking}
        onRetry={goHome}
        onInvite={invite}
        onOpen={(id) => open(PAGES[id] === "learn" ? "practice" : PAGES[id])}
        onLogout={onLogout}
      />,
    );
  const scene = (
    <PageScene
      home={page === "home"}
      source={
        practice || tutoring || sketch
          ? undefined
          : page === "learn"
            ? showLandscape
              ? landscape
              : require("./assets/adventure/academy.webp")
            : require("./assets/adventure/landscape.webp")
      }
    >
      {sketch && <Paper />}
      {/* One way back, as on the website; inside a subject its own page has it. */}
      {sketch && !practice && !tutoring && (page !== "learn" || atPracticeRoot) && (
        <View style={s.header}>
          <DashedButton label={"← " + t("Home", "Tuis")} name={t("Home", "Tuis")} onPress={goHome} />
        </View>
      )}
      {!sketch && !practice && !tutoring && page !== "home" && (
        <View style={s.header}>
          <BrandWordmark />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Home", "Tuis")}
            onPress={goHome}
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
              page !== "learn" &&
                !tutoring &&
                !sketch && { flexGrow: 1, justifyContent: "center" },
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
                sketch && s.sketchPanel,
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
                    goHome();
                  }}
                />
              ) : tutoring ? (
                <LiveTutor
                  api={api}
                  token={token}
                  lang={lang}
                  buddy={buddy}
                  // The board's own step: the button opens exactly what it said.
                  step={sketch ? offered : undefined}
                  onExpired={onExpired}
                  onClose={goHome}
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
                  homeWords={home?.words}
                  start={topicAt}
                  onShow={(y) => scrollRef.current?.scrollTo({ y, animated: true })}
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
  return look(scene);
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
  sketchPanel: { backgroundColor: "transparent" },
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
