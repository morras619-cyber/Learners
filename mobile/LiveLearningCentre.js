import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  ImageBackground,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SubjectCarousel from "./SubjectCarousel";
import AdventureHeader from "./AdventureHeader";
import LivePractice from "./LivePractice";
import OpenPractice from "./OpenPractice";
const { subjectArtKey } = require("./subjectCarousel.cjs");
const art = {
  math: require("./assets/subjects/math.webp"),
  english: require("./assets/subjects/english.webp"),
  afrikaans: require("./assets/subjects/afrikaans.webp"),
  science: require("./assets/subjects/science.webp"),
  geography: require("./assets/subjects/geography.webp"),
  history: require("./assets/subjects/history.webp"),
  life: require("./assets/subjects/life.webp"),
  creative: require("./assets/subjects/creative.webp"),
};
export default function LiveLearningCentre({
  api,
  token,
  profile,
  buddy,
  onExpired,
  onPracticeChange,
}) {
  const lang = profile.language === "af" || profile.language === "af-ZA" ? 1 : 0;
  const t = (en, af) => (lang ? af : en);
  const [subject, S] = useState(null),
    [term, T] = useState(null),
    [topic, Q] = useState(null),
    [retry, R] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const openSession = (id) => {
    setSessionId(id);
    onPracticeChange?.(true);
  };
  const [starting, setStarting] = useState(false);
  const startLock = useRef(false);
  const [startError, setStartError] = useState(false);
  // The loaded data and any error belong to one request; a new request shows "loading" without
  // resetting state inside the effect.
  const [result, D] = useState(null),
    [failure, E] = useState(null);
  const isCurrent = (r) =>
    r !== null &&
    r.api === api &&
    r.token === token &&
    r.subject === subject &&
    r.topic === topic &&
    r.retry === retry;
  const expired = useEffectEvent(() => onExpired());
  useEffect(() => {
    let live = true;
    const request = { api, token, subject, topic, retry };
    (topic ? api.topic(token, topic) : subject ? api.subject(token, subject) : api.subjects(token))
      .then((data) => {
        if (!live) return;
        if (data.version !== 1) throw Error("invalid_response");
        D({ ...request, data });
      })
      .catch((e) => {
        if (!live) return;
        if (e.message === "unauthorized") expired();
        else E(request);
      });
    return () => {
      live = false;
    };
  }, [api, token, subject, topic, retry]);
  const data = isCurrent(result) ? result.data : null;
  const error = isCurrent(failure);
  const back = () => {
    E(null);
    if (starting) return;
    setStartError(false);
    if (topic) Q(null);
    else if (term) T(null);
    else S(null);
  };
  const button = (label, fn) => (
    <Pressable accessibilityRole="button" onPress={fn} style={s.button}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  const row = (label, fn) => (
    <Pressable accessibilityRole="button" style={s.row} onPress={fn}>
      <Text style={[s.label, { flex: 1, textAlign: "left" }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color="#105B56" />
    </Pressable>
  );
  const subjects = (data?.subjects || []).map((x) => ({ ...x, names: [x.name, x.name] }));
  const start = async () => {
    if (startLock.current || !data?.activities?.practice) return;
    startLock.current = true;
    setStarting(true);
    setStartError(false);
    try {
      const round = await api.startPractice(token, topic);
      if (round.version !== 1 || typeof round.sessionId !== "string")
        throw Error("invalid_response");
      openSession(round.sessionId);
    } catch (e) {
      if (e.message === "unauthorized") onExpired();
      else setStartError(true);
    } finally {
      startLock.current = false;
      setStarting(false);
    }
  };
  if (sessionId)
    return (
      <LivePractice
        key={sessionId}
        api={api}
        token={token}
        sessionId={sessionId}
        lang={lang}
        buddy={buddy}
        onExpired={onExpired}
        onClose={() => {
          setSessionId(null);
          onPracticeChange?.(false);
          R((n) => n + 1);
        }}
      />
    );
  return (
    <View style={s.root}>
      {subject && button(t("Back", "Terug"), back)}
      {!subject ? (
        <ImageBackground
          source={require("./assets/adventure/wood.webp")}
          resizeMode="cover"
          imageStyle={s.gradeBoardImage}
          style={s.gradeBoard}
        >
          <Text style={[s.label, { color: "#FFF7E6", fontSize: 25 }]}>
            {t("Grade", "Graad")} {profile.gradeNumber}
          </Text>
        </ImageBackground>
      ) : (
        <AdventureHeader
          title={data?.topic?.title || data?.subject?.name || t("Learning Centre", "Leersentrum")}
          subtitle={
            t("Grade", "Graad") +
            " " +
            profile.gradeNumber +
            (term ? " · " + t("Term", "Kwartaal") + " " + term : "")
          }
          buddy={buddy}
        />
      )}
      {error ? (
        <View style={s.panel}>
          <Text accessibilityRole="alert" style={s.body}>
            {t("Could not load the curriculum.", "Kon nie die kurrikulum laai nie.")}
          </Text>
          {button(t("Try again", "Probeer weer"), () => {
            E(null);
            R((x) => x + 1);
          })}
        </View>
      ) : !data ? (
        <ActivityIndicator color="#105B56" accessibilityLabel={t("Loading", "Laai")} />
      ) : (
        <>
          {data.showsDraft && (
            <View style={s.notice}>
              <Text style={s.body}>
                {t(
                  "Prototype - content not yet teacher-reviewed",
                  "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
                )}
              </Text>
            </View>
          )}
          {!subject ? (
            <>
              <OpenPractice
                api={api}
                token={token}
                lang={lang}
                onOpen={openSession}
                onExpired={onExpired}
              />
              <Text style={s.label}>{t("Choose your subject", "Kies jou vak")}</Text>
              {subjects.length ? (
                <SubjectCarousel
                  subjects={subjects}
                  art={art}
                  lang={lang}
                  onOpen={(x) => S(x.code)}
                />
              ) : (
                <Text style={s.body}>
                  {t("No subjects available.", "Geen vakke beskikbaar nie.")}
                </Text>
              )}
            </>
          ) : topic ? (
            <View style={s.panel}>
              <Text style={s.label}>{t("What you will learn", "Wat jy sal leer")}</Text>
              {(data.objectives || []).map((o) => (
                <View key={o.id}>
                  <Text accessibilityLanguage={o.afrikaans ? "af-ZA" : "en-ZA"} style={s.body}>
                    {o.text}
                  </Text>
                  {o.shownInEnglish && lang === 1 && <Text style={s.body}>English</Text>}
                </View>
              ))}
              {!data.objectives?.length && (
                <Text style={s.body}>
                  {t("No objectives available.", "Geen leerdoelwitte beskikbaar nie.")}
                </Text>
              )}
              {data.activities?.practice && (
                <Pressable
                  accessibilityRole="button"
                  disabled={starting}
                  onPress={start}
                  style={s.button}
                >
                  <Text style={s.label}>
                    {starting ? t("Opening…", "Maak oop…") : t("Start practice", "Begin oefening")}
                  </Text>
                </Pressable>
              )}
              {startError && (
                <Text accessibilityRole="alert" style={s.body}>
                  {t(
                    "Could not open the round. Try again or return to your subjects to carry on.",
                    "Kon nie die rondte oopmaak nie. Probeer weer of keer terug na jou vakke om voort te gaan.",
                  )}
                </Text>
              )}
              <Text style={s.body}>
                {t(
                  "Interactive lessons are not connected yet.",
                  "Interaktiewe lesse is nog nie gekoppel nie.",
                )}
              </Text>
            </View>
          ) : term ? (
            <View style={s.panel}>
              <Text style={s.label}>{t("Topics", "Onderwerpe")}</Text>
              {(data.terms?.find((x) => x.number === term)?.topics || []).map((x) => (
                <React.Fragment key={x.id}>
                  {row(
                    x.title +
                      (x.inClass ? " · " + t("In class", "In die klas") : "") +
                      (x.star ? " ★" : ""),
                    () => Q(x.id),
                  )}
                </React.Fragment>
              ))}
            </View>
          ) : (
            <>
              {art[subjectArtKey(subject)] && (
                <Image source={art[subjectArtKey(subject)]} style={s.hero} />
              )}
              <Text style={s.label}>{t("Explore your curriculum", "Verken jou kurrikulum")}</Text>
              <View style={s.grid}>
                {(data.terms || []).map((x) => (
                  <Pressable
                    key={x.number}
                    accessibilityRole="button"
                    style={s.term}
                    onPress={() => T(x.number)}
                  >
                    <Ionicons name="book-outline" size={30} color="#105B56" />
                    <Text style={s.label}>
                      {t("Term", "Kwartaal")} {x.number}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  root: { gap: 12 },
  gradeBoard: {
    alignSelf: "center",
    minWidth: 150,
    minHeight: 56,
    marginTop: 10,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#D9A364",
    overflow: "hidden",
  },
  gradeBoardImage: { borderRadius: 12 },
  label: {
    fontSize: 16,
    fontFamily: "NunitoSans_800ExtraBold",
    color: "#193C38",
    textAlign: "center",
  },
  body: { fontSize: 15, lineHeight: 22, color: "#526D67" },
  notice: { padding: 10, borderRadius: 14, backgroundColor: "#FFF0CC" },
  panel: { padding: 16, borderRadius: 20, backgroundColor: "white", gap: 12 },
  button: { padding: 14, backgroundColor: "#FFB84D", borderRadius: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F2F4EF",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  term: {
    flexGrow: 1,
    flexBasis: "45%",
    minHeight: 100,
    backgroundColor: "#DCECE5",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  hero: { width: "100%", height: 150, borderRadius: 20 },
});
