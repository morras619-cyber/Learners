// A subject in the one learner look, as on the website (src/app/kids/subjects/[code]/page.tsx): the
// planner's one step in this subject, the class topic, every topic as a direct choice (this
// term's open), and other ways to practise. The page only shows what the server sent.
import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  Heading,
  INK_SOFT,
  InkButton,
  NoteGrid,
  PageTitle,
  PrototypeNotice,
  StickyNote,
  SubjectPicture,
  TEXT,
  Taped,
} from "./SketchParts";
import { DISPLAY_SEMIBOLD } from "./displayTypography";
import WorkshopEntry from "./Workshop";
const { MINT } = require("./softMint.cjs");
const { CHALLENGES } = require("./challengeWords.cjs");
const { resumeForSubject } = require("./subjectOverview.cjs");

export default function SketchSubject({
  api,
  token,
  lang,
  grade,
  buddy,
  subjectCode,
  data,
  invitation,
  challenges,
  starting,
  startError,
  changed,
  onStep,
  onShow,
  onTopic,
  onOpen,
  onChallenge,
  onExpired,
}) {
  const t = (en, af) => (lang ? af : en);
  const [open, setOpen] = useState([]);
  const expired = useEffectEvent(() => onExpired());
  useEffect(() => {
    let live = true;
    api
      .openPractice(token)
      .then((r) => live && r.version === 1 && Array.isArray(r.open) && setOpen(r.open))
      .catch((e) => live && e.message === "unauthorized" && expired());
    return () => {
      live = false;
    };
  }, [api, token]);
  const resume = resumeForSubject(open, subjectCode);
  // The website's own layout of this page, from the server (subjectLayout).
  const { openTerm, classCard, classOnly, words: w } = data.page;
  const inClass = data.terms.flatMap((x) => x.topics).find((x) => x.id === classCard);
  const [shown, setShown] = useState(openTerm);
  const topics = useRef({ page: 0, list: 0 });
  const [others, setOthers] = useState(false);
  const words = CHALLENGES[lang];
  return (
    <View style={s.root} onLayout={(e) => (topics.current.page = e.nativeEvent.layout.y)}>
      <PageTitle picture={<SubjectPicture code={subjectCode} />}>{data.subject.name}</PageTitle>
      {changed && (
        <Text accessibilityRole="alert" style={s.about}>
          {changed}
        </Text>
      )}
      {invitation && (
        <Taped>
          <Text accessibilityRole="header" style={s.line}>
            {invitation.title}
          </Text>
          {/* Grades 1-3: the plan's own topic line is not for them, as on the website. */}
          {grade > 3 && <Text style={s.about}>{invitation.line}</Text>}
          <View style={s.choices}>
            <InkButton
              arrow
              label={invitation.action}
              disabled={starting}
              onPress={() => onStep(invitation.step)}
            />
            {/* The equal other choice (LE2 section 4): the topics just below. */}
            {invitation.other && (
              <InkButton
                other
                label={invitation.other.short}
                name={invitation.other.name}
                onPress={() => onShow?.(topics.current.page + topics.current.list)}
              />
            )}
          </View>
        </Taped>
      )}
      {inClass && (
        <Taped>
          <Text accessibilityRole="header" style={s.kicker}>
            {w.inClassNow}
          </Text>
          <Text style={s.line}>{inClass.title}</Text>
          <View style={s.choices}>
            <InkButton
              arrow
              label={w.carryOn}
              name={`${w.carryOn}: ${inClass.title}`}
              onPress={() => onTopic(inClass.id)}
            />
          </View>
        </Taped>
      )}
      {resume && (
        <View style={s.carryOn}>
          <InkButton
            other
            label={`${t("Carry on", "Gaan voort")}: ${resume.topic.title}`}
            onPress={() => onOpen(resume.sessionId)}
          />
        </View>
      )}
      {startError && (
        <Text accessibilityRole="alert" style={s.about}>
          {t(
            "Could not open the round. Try again.",
            "Ons kon nie die rondte oopmaak nie. Probeer weer.",
          )}
        </Text>
      )}
      <View onLayout={(e) => (topics.current.list = e.nativeEvent.layout.y)} />
      {!data.terms.length && <Text style={s.about}>{w.none}</Text>}
      {data.terms.map((term) => {
        const isOpen = shown === term.number;
        return (
          <View key={term.number} style={s.term}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t("Term", "Kwartaal")} ${term.number}`}
              accessibilityState={{ expanded: isOpen }}
              onPress={() => setShown(isOpen ? null : term.number)}
              style={s.termRow}
            >
              <Text style={s.termName}>
                {t("Term", "Kwartaal")} {term.number}
              </Text>
              <Text style={s.termName}>{isOpen ? "–" : "+"}</Text>
            </Pressable>
            {isOpen && (
              <NoteGrid>
                {term.topics.map((x, i) => (
                  <StickyNote
                    key={x.id}
                    short
                    index={i}
                    label={x.title}
                    name={
                      x.title +
                      (x.inClass ? `, ${w.inClassNow}` : "") +
                      (x.star ? `, ${t("star", "ster")}` : "")
                    }
                    note={x.inClass ? w.inClassNow : null}
                    badge={x.star ? "★" : null}
                    onPress={() => onTopic(x.id)}
                  />
                ))}
              </NoteGrid>
            )}
          </View>
        );
      })}
      {challenges.length > 0 && (
        <View>
          <Heading>{words.moreWays}</Heading>
          <NoteGrid>
            {challenges.map((kind, i) => (
              <StickyNote
                key={kind}
                index={i + 1}
                label={words[kind]}
                note={words[kind + "About"]}
                disabled={starting}
                onPress={() => onChallenge(kind)}
              />
            ))}
          </NoteGrid>
        </View>
      )}
      {grade === 6 && subjectCode === "MATH" && data.showsDraft === true && (
        <WorkshopEntry lang={lang} buddy={buddy} />
      )}
      {classOnly.length > 0 && (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={w.classOnly}
            accessibilityState={{ expanded: others }}
            onPress={() => setOthers(!others)}
            style={s.termRow}
          >
            <Text style={s.termName}>{w.classOnly}</Text>
            <Text style={s.termName}>{others ? "–" : "+"}</Text>
          </Pressable>
          {others && <Text style={s.about}>{w.classOnlyWhy}</Text>}
          {others &&
            classOnly.map((title) => (
              <Text key={title} style={s.about}>
                {title}
              </Text>
            ))}
        </View>
      )}
      {data.showsDraft && (
        <PrototypeNotice>
          {t(
            "Prototype - content not yet teacher-reviewed",
            "Prototipe – inhoud nog nie deur ’n onderwyser nagegaan nie",
          )}
        </PrototypeNotice>
      )}
    </View>
  );
}
const BLACK = "NunitoSans_800ExtraBold";
const s = StyleSheet.create({
  root: { gap: 18 },
  line: {
    marginTop: 4,
    fontFamily: DISPLAY_SEMIBOLD,
    fontSize: 24,
    lineHeight: 30,
    color: TEXT,
  },
  kicker: {
    fontFamily: BLACK,
    fontSize: 15,
    color: INK_SOFT,
  },
  about: {
    marginTop: 8,
    fontFamily: "NunitoSans_700Bold",
    fontSize: 17,
    lineHeight: 24,
    color: INK_SOFT,
  },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 16 },
  carryOn: { flexDirection: "row" },
  term: { gap: 4 },
  termRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: MINT.edge,
  },
  termName: { flexShrink: 1, fontFamily: DISPLAY_SEMIBOLD, fontSize: 20, color: TEXT },
});
